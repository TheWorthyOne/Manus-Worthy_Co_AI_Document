import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PenTool, ArrowLeft, Download, Copy, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import { trackDocumentGeneration } from "@/lib/analytics";

type DocumentType = "proposal" | "contract" | "invoice" | "nda" | "sow" | "receipt";

export default function GenerateDocument() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [generatedContent, setGeneratedContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  
  const docType = location.split("/").pop() as DocumentType;
  const generateMutation = trpc.documents.generate.useMutation();
  const { data: clients } = trpc.clients.list.useQuery(undefined, { enabled: !!user });

  // Form states for different document types
  const [proposalForm, setProposalForm] = useState({
    clientName: "",
    projectScope: "",
    deliverables: "",
    timeline: "",
    budget: "",
  });

  const [contractForm, setContractForm] = useState({
    clientName: "",
    freelancerName: user?.name || "",
    projectScope: "",
    deliverables: "",
    paymentTerms: "",
    timeline: "",
    revisions: "",
    ipRights: "",
  });

  const [invoiceForm, setInvoiceForm] = useState({
    invoiceNumber: `INV-${Date.now()}`,
    clientName: "",
    clientAddress: "",
    freelancerName: user?.name || "",
    freelancerAddress: "",
    freelancerEmail: user?.email || "",
    items: [{ description: "", quantity: 1, rate: 0 }],
    dueDate: "",
    paymentInstructions: "",
  });

  const [ndaForm, setNdaForm] = useState({
    disclosingParty: "",
    receivingParty: "",
    purpose: "",
    duration: "",
    confidentialInfo: "",
  });

  const [sowForm, setSowForm] = useState({
    clientName: "",
    freelancerName: user?.name || "",
    projectName: "",
    projectDescription: "",
    deliverables: "",
    milestones: "",
    timeline: "",
    budget: "",
    assumptions: "",
    outOfScope: "",
  });

  const [receiptForm, setReceiptForm] = useState({
    receiptNumber: `RCP-${Date.now()}`,
    clientName: "",
    clientEmail: "",
    freelancerName: user?.name || "",
    freelancerEmail: user?.email || "",
    items: [{ description: "", quantity: 1, rate: 0 }],
    paymentMethod: "",
    paymentDate: new Date().toISOString().split('T')[0],
    invoiceReference: "",
    notes: "",
  });

  const handleGenerate = async () => {
    let params: any = {};
    let title = "";

    if (docType === "proposal") {
      if (!proposalForm.clientName || !proposalForm.projectScope || !proposalForm.deliverables) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = proposalForm;
      title = `Proposal for ${proposalForm.clientName}`;
    } else if (docType === "contract") {
      if (!contractForm.clientName || !contractForm.projectScope || !contractForm.deliverables || !contractForm.paymentTerms) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = contractForm;
      title = `Contract with ${contractForm.clientName}`;
    } else if (docType === "invoice") {
      if (!invoiceForm.clientName || invoiceForm.items.length === 0) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = invoiceForm;
      title = `Invoice ${invoiceForm.invoiceNumber}`;
    } else if (docType === "nda") {
      if (!ndaForm.disclosingParty || !ndaForm.receivingParty || !ndaForm.purpose) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = ndaForm;
      title = `NDA between ${ndaForm.disclosingParty} and ${ndaForm.receivingParty}`;
    } else if (docType === "sow") {
      if (!sowForm.clientName || !sowForm.projectName || !sowForm.projectDescription || !sowForm.deliverables) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = sowForm;
      title = `SOW - ${sowForm.projectName}`;
    } else if (docType === "receipt") {
      if (!receiptForm.clientName || receiptForm.items.length === 0 || !receiptForm.paymentMethod) {
        toast.error("Please fill in all required fields");
        return;
      }
      params = receiptForm;
      title = `Receipt ${receiptForm.receiptNumber}`;
    }

    try {
      const result = await generateMutation.mutateAsync({
        type: docType,
        title,
        params,
      });
      
      setGeneratedContent(result.content);
      setEditedContent(result.content);
      toast.success("Document generated successfully!");
      
      // Track document generation
      trackDocumentGeneration(docType);
      
      if (result.usage.limit && result.usage.limit !== -1 && result.usage.current >= result.usage.limit) {
        toast.warning("You've reached your free tier limit. Upgrade to Pro for unlimited generations!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to generate document");
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(isEditing ? editedContent : generatedContent);
    toast.success("Copied to clipboard!");
  };

  const handleDownloadMarkdown = () => {
    const content = isEditing ? editedContent : generatedContent;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${docType}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as Markdown!");
  };

  const getDocumentTitle = () => {
    if (docType === "proposal") return "Generate Proposal";
    if (docType === "contract") return "Generate Contract";
    if (docType === "invoice") return "Generate Invoice";
    if (docType === "nda") return "Generate NDA";
    if (docType === "sow") return "Generate Statement of Work";
    if (docType === "receipt") return "Generate Receipt";
    return "Generate Document";
  };

  const getDocumentDescription = () => {
    if (docType === "proposal") return "Create a persuasive project proposal with AI";
    if (docType === "contract") return "Generate a legally-sound service agreement";
    if (docType === "invoice") return "Create a professional itemized invoice";
    if (docType === "nda") return "Generate a comprehensive non-disclosure agreement";
    if (docType === "sow") return "Create a detailed statement of work";
    if (docType === "receipt") return "Generate a professional payment receipt";
    return "Generate a professional document with AI";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard">
            <div className="flex items-center gap-2 cursor-pointer">
              <PenTool className="h-6 w-6 text-amber-800" />
              <span className="text-2xl font-brand font-semibold text-amber-900">Worthy & Co.</span>
            </div>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link href="/dashboard">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <Card>
            <CardHeader>
              <CardTitle>{getDocumentTitle()}</CardTitle>
              <CardDescription>{getDocumentDescription()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Client Selector */}
              {clients && clients.length > 0 && (
                <div className="space-y-2 pb-4 border-b">
                  <Label htmlFor="client-select" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Quick Fill from Saved Client
                  </Label>
                  <Select value={selectedClientId} onValueChange={(value) => {
                    setSelectedClientId(value);
                    const client = clients.find(c => c.id.toString() === value);
                    if (client) {
                      // Auto-fill based on document type
                      if (docType === "proposal") {
                        setProposalForm(prev => ({
                          ...prev,
                          clientName: client.company || client.name,
                        }));
                      } else if (docType === "contract") {
                        setContractForm(prev => ({
                          ...prev,
                          clientName: client.company || client.name,
                        }));
                      } else if (docType === "invoice") {
                        setInvoiceForm(prev => ({
                          ...prev,
                          clientName: client.company || client.name,
                          clientAddress: client.address || "",
                        }));
                      } else if (docType === "nda") {
                        setNdaForm(prev => ({
                          ...prev,
                          receivingParty: client.company || client.name,
                        }));
                      } else if (docType === "sow") {
                        setSowForm(prev => ({
                          ...prev,
                          clientName: client.company || client.name,
                        }));
                      } else if (docType === "receipt") {
                        setReceiptForm(prev => ({
                          ...prev,
                          clientName: client.company || client.name,
                          clientEmail: client.email || "",
                        }));
                      }
                      toast.success(`Auto-filled from ${client.name}`);
                    }
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a client to auto-fill..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id.toString()}>
                          {client.name} {client.company && `(${client.company})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {docType === "proposal" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client Name *</Label>
                    <Input
                      id="clientName"
                      value={proposalForm.clientName}
                      onChange={(e) => setProposalForm({ ...proposalForm, clientName: e.target.value })}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectScope">Project Scope *</Label>
                    <Textarea
                      id="projectScope"
                      value={proposalForm.projectScope}
                      onChange={(e) => setProposalForm({ ...proposalForm, projectScope: e.target.value })}
                      placeholder="Describe the project goals and requirements..."
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliverables">Deliverables *</Label>
                    <Textarea
                      id="deliverables"
                      value={proposalForm.deliverables}
                      onChange={(e) => setProposalForm({ ...proposalForm, deliverables: e.target.value })}
                      placeholder="List what you will deliver..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeline">Timeline (Optional)</Label>
                    <Input
                      id="timeline"
                      value={proposalForm.timeline}
                      onChange={(e) => setProposalForm({ ...proposalForm, timeline: e.target.value })}
                      placeholder="4 weeks"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget">Budget (Optional)</Label>
                    <Input
                      id="budget"
                      value={proposalForm.budget}
                      onChange={(e) => setProposalForm({ ...proposalForm, budget: e.target.value })}
                      placeholder="$5,000"
                    />
                  </div>
                </>
              )}

              {docType === "contract" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client Name *</Label>
                    <Input
                      id="clientName"
                      value={contractForm.clientName}
                      onChange={(e) => setContractForm({ ...contractForm, clientName: e.target.value })}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freelancerName">Your Name *</Label>
                    <Input
                      id="freelancerName"
                      value={contractForm.freelancerName}
                      onChange={(e) => setContractForm({ ...contractForm, freelancerName: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectScope">Project Scope *</Label>
                    <Textarea
                      id="projectScope"
                      value={contractForm.projectScope}
                      onChange={(e) => setContractForm({ ...contractForm, projectScope: e.target.value })}
                      placeholder="Detailed description of work to be performed..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliverables">Deliverables *</Label>
                    <Textarea
                      id="deliverables"
                      value={contractForm.deliverables}
                      onChange={(e) => setContractForm({ ...contractForm, deliverables: e.target.value })}
                      placeholder="List all deliverables..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentTerms">Payment Terms *</Label>
                    <Input
                      id="paymentTerms"
                      value={contractForm.paymentTerms}
                      onChange={(e) => setContractForm({ ...contractForm, paymentTerms: e.target.value })}
                      placeholder="50% upfront, 50% upon completion"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeline">Timeline (Optional)</Label>
                    <Input
                      id="timeline"
                      value={contractForm.timeline}
                      onChange={(e) => setContractForm({ ...contractForm, timeline: e.target.value })}
                      placeholder="6 weeks from contract signing"
                    />
                  </div>
                </>
              )}

              {docType === "invoice" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      value={invoiceForm.invoiceNumber}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, invoiceNumber: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client Name *</Label>
                    <Input
                      id="clientName"
                      value={invoiceForm.clientName}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, clientName: e.target.value })}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientAddress">Client Address (Optional)</Label>
                    <Input
                      id="clientAddress"
                      value={invoiceForm.clientAddress}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, clientAddress: e.target.value })}
                      placeholder="123 Main St, City, State 12345"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Line Items *</Label>
                    {invoiceForm.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-3 gap-2">
                        <Input
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => {
                            const newItems = [...invoiceForm.items];
                            newItems[index].description = e.target.value;
                            setInvoiceForm({ ...invoiceForm, items: newItems });
                          }}
                        />
                        <Input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => {
                            const newItems = [...invoiceForm.items];
                            newItems[index].quantity = parseInt(e.target.value) || 1;
                            setInvoiceForm({ ...invoiceForm, items: newItems });
                          }}
                        />
                        <Input
                          type="number"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => {
                            const newItems = [...invoiceForm.items];
                            newItems[index].rate = parseFloat(e.target.value) || 0;
                            setInvoiceForm({ ...invoiceForm, items: newItems });
                          }}
                        />
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setInvoiceForm({
                        ...invoiceForm,
                        items: [...invoiceForm.items, { description: "", quantity: 1, rate: 0 }]
                      })}
                    >
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date (Optional)</Label>
                    <Input
                      id="dueDate"
                      value={invoiceForm.dueDate}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                      placeholder="Net 30"
                    />
                  </div>
                </>
              )}

              {docType === "nda" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="disclosingParty">Disclosing Party *</Label>
                    <Input
                      id="disclosingParty"
                      value={ndaForm.disclosingParty}
                      onChange={(e) => setNdaForm({ ...ndaForm, disclosingParty: e.target.value })}
                      placeholder="Company or individual sharing confidential information"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="receivingParty">Receiving Party *</Label>
                    <Input
                      id="receivingParty"
                      value={ndaForm.receivingParty}
                      onChange={(e) => setNdaForm({ ...ndaForm, receivingParty: e.target.value })}
                      placeholder="Company or individual receiving confidential information"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="purpose">Purpose of Disclosure *</Label>
                    <Textarea
                      id="purpose"
                      value={ndaForm.purpose}
                      onChange={(e) => setNdaForm({ ...ndaForm, purpose: e.target.value })}
                      placeholder="Describe the business purpose for sharing confidential information..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (Optional)</Label>
                    <Input
                      id="duration"
                      value={ndaForm.duration}
                      onChange={(e) => setNdaForm({ ...ndaForm, duration: e.target.value })}
                      placeholder="2 years from signing"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confidentialInfo">Types of Confidential Information (Optional)</Label>
                    <Textarea
                      id="confidentialInfo"
                      value={ndaForm.confidentialInfo}
                      onChange={(e) => setNdaForm({ ...ndaForm, confidentialInfo: e.target.value })}
                      placeholder="Business plans, financial data, customer lists, etc."
                      rows={3}
                    />
                  </div>
                </>
              )}

              {docType === "sow" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client Name *</Label>
                    <Input
                      id="clientName"
                      value={sowForm.clientName}
                      onChange={(e) => setSowForm({ ...sowForm, clientName: e.target.value })}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freelancerName">Your Name *</Label>
                    <Input
                      id="freelancerName"
                      value={sowForm.freelancerName}
                      onChange={(e) => setSowForm({ ...sowForm, freelancerName: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectName">Project Name *</Label>
                    <Input
                      id="projectName"
                      value={sowForm.projectName}
                      onChange={(e) => setSowForm({ ...sowForm, projectName: e.target.value })}
                      placeholder="Website Redesign Project"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectDescription">Project Description *</Label>
                    <Textarea
                      id="projectDescription"
                      value={sowForm.projectDescription}
                      onChange={(e) => setSowForm({ ...sowForm, projectDescription: e.target.value })}
                      placeholder="Detailed description of the project objectives and goals..."
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliverables">Deliverables *</Label>
                    <Textarea
                      id="deliverables"
                      value={sowForm.deliverables}
                      onChange={(e) => setSowForm({ ...sowForm, deliverables: e.target.value })}
                      placeholder="List specific deliverables with acceptance criteria..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="milestones">Milestones *</Label>
                    <Textarea
                      id="milestones"
                      value={sowForm.milestones}
                      onChange={(e) => setSowForm({ ...sowForm, milestones: e.target.value })}
                      placeholder="List project milestones and key checkpoints..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeline">Timeline *</Label>
                    <Input
                      id="timeline"
                      value={sowForm.timeline}
                      onChange={(e) => setSowForm({ ...sowForm, timeline: e.target.value })}
                      placeholder="8 weeks starting March 1, 2024"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget">Budget *</Label>
                    <Input
                      id="budget"
                      value={sowForm.budget}
                      onChange={(e) => setSowForm({ ...sowForm, budget: e.target.value })}
                      placeholder="$15,000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assumptions">Assumptions (Optional)</Label>
                    <Textarea
                      id="assumptions"
                      value={sowForm.assumptions}
                      onChange={(e) => setSowForm({ ...sowForm, assumptions: e.target.value })}
                      placeholder="List any assumptions or dependencies..."
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="outOfScope">Out of Scope (Optional)</Label>
                    <Textarea
                      id="outOfScope"
                      value={sowForm.outOfScope}
                      onChange={(e) => setSowForm({ ...sowForm, outOfScope: e.target.value })}
                      placeholder="Explicitly list what is NOT included in this project..."
                      rows={2}
                    />
                  </div>
                </>
              )}

              {docType === "receipt" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="receiptNumber">Receipt Number *</Label>
                    <Input
                      id="receiptNumber"
                      value={receiptForm.receiptNumber}
                      onChange={(e) => setReceiptForm({ ...receiptForm, receiptNumber: e.target.value })}
                      placeholder="RCP-001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client Name *</Label>
                    <Input
                      id="clientName"
                      value={receiptForm.clientName}
                      onChange={(e) => setReceiptForm({ ...receiptForm, clientName: e.target.value })}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail">Client Email (Optional)</Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      value={receiptForm.clientEmail}
                      onChange={(e) => setReceiptForm({ ...receiptForm, clientEmail: e.target.value })}
                      placeholder="client@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freelancerName">Your Name *</Label>
                    <Input
                      id="freelancerName"
                      value={receiptForm.freelancerName}
                      onChange={(e) => setReceiptForm({ ...receiptForm, freelancerName: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freelancerEmail">Your Email (Optional)</Label>
                    <Input
                      id="freelancerEmail"
                      type="email"
                      value={receiptForm.freelancerEmail}
                      onChange={(e) => setReceiptForm({ ...receiptForm, freelancerEmail: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Items/Services Paid For *</Label>
                    {receiptForm.items.map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => {
                            const newItems = [...receiptForm.items];
                            newItems[index].description = e.target.value;
                            setReceiptForm({ ...receiptForm, items: newItems });
                          }}
                        />
                        <Input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => {
                            const newItems = [...receiptForm.items];
                            newItems[index].quantity = parseInt(e.target.value) || 1;
                            setReceiptForm({ ...receiptForm, items: newItems });
                          }}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => {
                            const newItems = [...receiptForm.items];
                            newItems[index].rate = parseFloat(e.target.value) || 0;
                            setReceiptForm({ ...receiptForm, items: newItems });
                          }}
                          className="w-24"
                        />
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setReceiptForm({
                        ...receiptForm,
                        items: [...receiptForm.items, { description: "", quantity: 1, rate: 0 }]
                      })}
                    >
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Payment Method *</Label>
                    <Input
                      id="paymentMethod"
                      value={receiptForm.paymentMethod}
                      onChange={(e) => setReceiptForm({ ...receiptForm, paymentMethod: e.target.value })}
                      placeholder="Credit Card, Bank Transfer, PayPal, etc."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentDate">Payment Date *</Label>
                    <Input
                      id="paymentDate"
                      type="date"
                      value={receiptForm.paymentDate}
                      onChange={(e) => setReceiptForm({ ...receiptForm, paymentDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceReference">Invoice Reference (Optional)</Label>
                    <Input
                      id="invoiceReference"
                      value={receiptForm.invoiceReference}
                      onChange={(e) => setReceiptForm({ ...receiptForm, invoiceReference: e.target.value })}
                      placeholder="INV-001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={receiptForm.notes}
                      onChange={(e) => setReceiptForm({ ...receiptForm, notes: e.target.value })}
                      placeholder="Any additional notes or information..."
                      rows={2}
                    />
                  </div>
                </>
              )}

              <Button
                onClick={handleGenerate}
                disabled={generateMutation.isPending}
                className="w-full"
              >
                {generateMutation.isPending ? "Generating..." : "Generate Document"}
              </Button>
            </CardContent>
          </Card>

          {/* Preview Section */}
          <Card className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Document Preview</CardTitle>
                {generatedContent && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyToClipboard}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownloadMarkdown}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!generatedContent ? (
                <div className="text-center py-12 text-slate-500">
                  <p>Fill in the form and click "Generate Document" to see your AI-generated document here.</p>
                </div>
              ) : isEditing ? (
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  rows={20}
                  className="font-mono text-sm"
                />
              ) : (
                <div className="prose prose-sm max-w-none">
                  <Streamdown>{generatedContent}</Streamdown>
                </div>
              )}
              
              {generatedContent && (
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (isEditing) {
                        setGeneratedContent(editedContent);
                      }
                      setIsEditing(!isEditing);
                    }}
                  >
                    {isEditing ? "Save Changes" : "Edit Document"}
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
