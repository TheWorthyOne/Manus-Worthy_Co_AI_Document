import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getSubscriptionByUserId } from "./db";
import {
  parseCSV,
  validateCSVData,
  createBulkGenerationJob,
  updateBulkGenerationJob,
  getBulkGenerationJob,
  getUserBulkGenerationJobs,
  csvRowToDocumentParams,
} from "./bulkGeneration";
import { createDocument, checkRateLimit, incrementRateLimit } from "./db";
import { invokeLLM } from "./_core/llm";
import {
  getProposalPrompt,
  getContractPrompt,
  getInvoicePrompt,
  getNDAPrompt,
  getSOWPrompt,
  getReceiptPrompt,
} from "./aiPrompts";
import type { DocumentType } from "../drizzle/schema";

// Map document types to their prompt functions
const PROMPT_FUNCTIONS = {
  proposal: getProposalPrompt,
  contract: getContractPrompt,
  invoice: getInvoicePrompt,
  nda: getNDAPrompt,
  sow: getSOWPrompt,
  receipt: getReceiptPrompt,
};

export const bulkGenerationRouter = router({
  /**
   * Upload and parse CSV file for bulk generation
   */
  uploadCSV: protectedProcedure
    .input(
      z.object({
        csvContent: z.string(),
        documentType: z.enum(["proposal", "contract", "invoice", "nda", "sow", "receipt"]),
        fileName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user has Pro subscription
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== 'pro') {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Bulk generation is a Pro feature. Please upgrade to access this feature.",
        });
      }
      try {
        // Parse CSV
        const data = parseCSV(input.csvContent);

        // Validate CSV data
        const validation = validateCSVData(data, input.documentType);
        if (!validation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `CSV validation failed: ${validation.errors.join(", ")}`,
          });
        }

        // Create bulk generation job
        const jobId = await createBulkGenerationJob(
          ctx.user.id,
          input.documentType,
          input.fileName,
          data.length
        );

        return {
          success: true,
          jobId,
          rowCount: data.length,
          message: `CSV uploaded successfully. ${data.length} documents will be generated.`,
        };
      } catch (error: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error.message || "Failed to parse CSV file",
        });
      }
    }),

  /**
   * Start bulk document generation
   */
  generateBulk: protectedProcedure
    .input(
      z.object({
        jobId: z.number(),
        csvContent: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user has Pro subscription
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== 'pro') {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Bulk generation is a Pro feature. Please upgrade to access this feature.",
        });
      }
      // Get job details
      const job = await getBulkGenerationJob(input.jobId);
      if (!job) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Bulk generation job not found",
        });
      }

      if (job.userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You do not have permission to access this job",
        });
      }

      // Update job status to processing
      await updateBulkGenerationJob(input.jobId, { status: "processing" });

      // Parse CSV data
      const data = parseCSV(input.csvContent);
      const documentType = job.documentType as DocumentType;

      let successCount = 0;
      let failureCount = 0;
      const errors: string[] = [];

      // Process each row
      for (let i = 0; i < data.length; i++) {
        try {
          const row = data[i];
          const params = csvRowToDocumentParams(row, documentType);

          // Generate document title
          const title = `${documentType.toUpperCase()} - ${params.clientName || params.disclosingParty || `Row ${i + 1}`}`;

          // Get the appropriate prompt function
          const promptFn = PROMPT_FUNCTIONS[documentType];
          const prompt = promptFn(params);

          // Generate document content using AI
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are a professional document generator. Create well-structured, professional documents.",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
          });

          const content = response.choices[0]?.message?.content || "";

          // Save document to database
          await createDocument({
            userId: ctx.user.id,
            type: documentType,
            title,
            content: typeof content === 'string' ? content : JSON.stringify(content),
            metadata: JSON.stringify(params),
          });

          successCount++;
        } catch (error: any) {
          failureCount++;
          errors.push(`Row ${i + 1}: ${error.message}`);
        }
      }

      // Update job with results
      await updateBulkGenerationJob(input.jobId, {
        status: failureCount === data.length ? "failed" : "completed",
        successCount,
        failureCount,
        errorLog: JSON.stringify(errors),
        completedAt: new Date(),
      });

      return {
        success: true,
        successCount,
        failureCount,
        errors,
        message: `Bulk generation completed. ${successCount} documents generated successfully, ${failureCount} failed.`,
      };
    }),

  /**
   * Get bulk generation job status
   */
  getJobStatus: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .query(async ({ input, ctx }) => {
      const job = await getBulkGenerationJob(input.jobId);

      if (!job) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Bulk generation job not found",
        });
      }

      if (job.userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You do not have permission to access this job",
        });
      }

      return job;
    }),

  /**
   * Get all bulk generation jobs for current user
   */
  listJobs: protectedProcedure.query(async ({ ctx }) => {
    return await getUserBulkGenerationJobs(ctx.user.id);
  }),

  /**
   * Get CSV template for a document type
   */
  getCSVTemplate: protectedProcedure
    .input(z.object({ documentType: z.enum(["proposal", "contract", "invoice", "nda", "sow", "receipt"]) }))
    .query(({ input }) => {
      const templates = {
        proposal: "clientName,projectTitle,projectDescription,deliverables,timeline,budget,terms\nAcme Corp,Website Redesign,Complete overhaul of company website,New homepage and 5 pages,8 weeks,$15000,Net 30",
        contract: "clientName,freelancerName,projectDescription,deliverables,paymentTerms,startDate,endDate\nAcme Corp,John Doe,Website Development,Responsive website with CMS,50% upfront 50% on completion,2024-01-15,2024-03-15",
        invoice: "invoiceNumber,clientName,clientAddress,items,dueDate,notes\nINV-001,Acme Corp,\"123 Main St, City, State\",\"Web Design:1:5000|Development:1:8000\",Net 30,Thank you for your business",
        nda: "disclosingParty,receivingParty,purpose,duration,confidentialInfo\nAcme Corp,Tech LLC,Software development partnership,2 years,\"Business plans, technical specs, customer data\"",
        sow: "clientName,freelancerName,projectName,projectDescription,deliverables,milestones,timeline,budget\nAcme Corp,John Doe,Website Redesign,Complete website overhaul,\"New homepage, 5 pages, CMS\",\"Design approval, Development, Launch\",8 weeks,$15000",
        receipt: "receiptNumber,clientName,freelancerName,items,paymentMethod,paymentDate\nRCP-001,Acme Corp,John Doe,\"Web Design:1:5000|Development:1:8000\",Bank Transfer,2024-01-15",
      };

      return {
        template: templates[input.documentType],
        documentType: input.documentType,
      };
    }),
});
