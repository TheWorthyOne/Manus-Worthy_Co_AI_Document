import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Upload, Download, FileText, CheckCircle, XCircle, Crown, ArrowLeft, PenTool } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function BulkGeneration() {
  const { user, loading: authLoading } = useAuth();
  const [documentType, setDocumentType] = useState<"proposal" | "contract" | "invoice" | "nda" | "sow" | "receipt">("proposal");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvContent, setCsvContent] = useState<string>("");
  const [jobId, setJobId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<{ successCount: number; failureCount: number; errors: string[] } | null>(null);

  const { data: subscription } = trpc.subscription.getStatus.useQuery();
  const isPro = subscription?.tier === 'pro';

  const uploadMutation = trpc.bulkGeneration.uploadCSV.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setJobId(data.jobId);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const generateMutation = trpc.bulkGeneration.generateBulk.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setResults({
        successCount: data.successCount,
        failureCount: data.failureCount,
        errors: data.errors,
      });
      setIsProcessing(false);
    },
    onError: (error) => {
      toast.error(error.message);
      setIsProcessing(false);
    },
  });

  const templateQuery = trpc.bulkGeneration.getCSVTemplate.useQuery(
    { documentType },
    { enabled: !!documentType }
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setCsvContent(content);
      };
      reader.readAsText(file);
    }
  };

  const handleUpload = () => {
    if (!csvFile || !csvContent) {
      toast.error("Please select a CSV file");
      return;
    }

    uploadMutation.mutate({
      csvContent,
      documentType,
      fileName: csvFile.name,
    });
  };

  const handleGenerate = () => {
    if (!jobId || !csvContent) {
      toast.error("Please upload a CSV file first");
      return;
    }

    setIsProcessing(true);
    setResults(null);
    generateMutation.mutate({
      jobId,
      csvContent,
    });
  };

  const handleDownloadTemplate = () => {
    if (!templateQuery.data) return;

    const blob = new Blob([templateQuery.data.template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentType}_template.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F1E8] via-[#E8DCC8] to-[#D4C5A9]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8B7355]" />
      </div>
    );
  }

  if (!user) {
    window.location.href = getLoginUrl();
    return null;
  }

  if (!isPro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] via-[#E8DCC8] to-[#D4C5A9]">
        {/* Top Navigation Bar */}
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <PenTool className="h-6 w-6 text-[#8B7355]" />
                <span className="text-2xl font-brand font-semibold text-[#3D3020]">Worthy & Co.</span>
              </div>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" className="text-[#8B7355] hover:text-[#6B5D4F] hover:bg-[#F5F1E8]">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </header>

        <div className="container mx-auto py-20 px-4">
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center">
                <Crown className="h-8 w-8 text-amber-800" />
              </div>
              <CardTitle className="text-3xl mb-2">Bulk Generation is a Pro Feature</CardTitle>
              <CardDescription className="text-lg">
                Upgrade to Pro to generate multiple documents at once by uploading a CSV file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-left bg-[#F5F1E8] p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Pro Features Include:</h3>
                  <ul className="space-y-2 text-sm text-[#6B5D4F]">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Bulk document generation from CSV files
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Advanced document types (NDA, SOW, Receipt)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Unlimited document generation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Priority support
                    </li>
                  </ul>
                </div>
                <Link href="/pricing">
                  <Button className="w-full bg-amber-800 hover:bg-amber-900 text-white">
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade to Pro
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] via-[#E8DCC8] to-[#D4C5A9]">
      {/* Top Navigation Bar */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <PenTool className="h-6 w-6 text-[#8B7355]" />
              <span className="text-2xl font-brand font-semibold text-[#3D3020]">Worthy & Co.</span>
            </div>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" className="text-[#8B7355] hover:text-[#6B5D4F] hover:bg-[#F5F1E8]">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto py-12 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-4xl font-bold text-[#3D3020]">Bulk Document Generation</h1>
            <Badge className="bg-amber-800 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Pro
            </Badge>
          </div>
          <p className="text-[#6B5D4F]">Generate multiple documents at once by uploading a CSV file</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Prepare Your CSV File</CardTitle>
              <CardDescription>
                Download a template and fill in your document data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="documentType">Document Type</Label>
                <Select value={documentType} onValueChange={(value: any) => setDocumentType(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="proposal">Proposal</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="invoice">Invoice</SelectItem>
                    <SelectItem value="nda">NDA</SelectItem>
                    <SelectItem value="sow">Statement of Work</SelectItem>
                    <SelectItem value="receipt">Receipt</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleDownloadTemplate}
                variant="outline"
                className="w-full"
                disabled={!templateQuery.data}
              >
                <Download className="w-4 h-4 mr-2" />
                Download CSV Template
              </Button>

              <div className="border-t pt-4">
                <Label htmlFor="csvFile">Upload Your CSV File</Label>
                <div className="mt-2">
                  <Input
                    id="csvFile"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                </div>
                {csvFile && (
                  <p className="text-sm text-[#6B5D4F] mt-2">
                    Selected: {csvFile.name}
                  </p>
                )}
              </div>

              <Button
                onClick={handleUpload}
                disabled={!csvFile || uploadMutation.isPending}
                className="w-full bg-[#8B7355] hover:bg-[#6B5D4F] text-white"
              >
                {uploadMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Upload className="w-4 h-4 mr-2" />
                Upload CSV
              </Button>
            </CardContent>
          </Card>

          {/* Generation Section */}
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Generate Documents</CardTitle>
              <CardDescription>
                Start the bulk generation process
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!jobId && (
                <div className="text-center py-8 text-[#6B5D4F]">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Upload a CSV file to get started</p>
                </div>
              )}

              {jobId && !isProcessing && !results && (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-800">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-semibold">CSV uploaded successfully!</span>
                    </div>
                    <p className="text-sm text-green-700 mt-1">
                      Ready to generate documents
                    </p>
                  </div>

                  <Button
                    onClick={handleGenerate}
                    disabled={generateMutation.isPending}
                    className="w-full bg-green-700 hover:bg-green-800 text-white"
                  >
                    {generateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Start Bulk Generation
                  </Button>
                </div>
              )}

              {isProcessing && (
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[#8B7355]" />
                    <p className="font-semibold text-[#3D3020]">Generating documents...</p>
                    <p className="text-sm text-[#6B5D4F]">This may take a few minutes</p>
                  </div>
                  <Progress value={50} className="w-full" />
                </div>
              )}

              {results && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">Generation Complete</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-blue-700">Successful:</span>
                        <Badge className="bg-green-600">{results.successCount}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-blue-700">Failed:</span>
                        <Badge className="bg-red-600">{results.failureCount}</Badge>
                      </div>
                    </div>
                  </div>

                  {results.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-h-48 overflow-y-auto">
                      <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        Errors
                      </h4>
                      <ul className="text-sm text-red-700 space-y-1">
                        {results.errors.map((error, index) => (
                          <li key={index}>• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Link href="/documents">
                    <Button className="w-full bg-[#8B7355] hover:bg-[#6B5D4F] text-white">
                      View Generated Documents
                    </Button>
                  </Link>

                  <Button
                    onClick={() => {
                      setJobId(null);
                      setCsvFile(null);
                      setCsvContent("");
                      setResults(null);
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Generate Another Batch
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
