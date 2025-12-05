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

type DocumentType = "proposal" | "contract" | "invoice";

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
    return "Generate Invoice";
  };

  const getDocumentDescription = () => {
    if (docType === "proposal") return "Create a persuasive project proposal with AI";
    if (docType === "contract") return "Generate a legally-sound service agreement";
    return "Create a professional itemized invoice";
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
