import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, FileText, Download, Mail, Trash2, Eye, ArrowLeft } from "lucide-react";
import { SendEmailDialog } from "@/components/SendEmailDialog";
import { toast } from "sonner";
import { Link } from "wouter";

export default function MyDocuments() {
  const [selectedDocument, setSelectedDocument] = useState<{ id: number; type: string } | null>(null);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);

  const { data: documents, isLoading, refetch } = trpc.documents.list.useQuery();

  const deleteDocumentMutation = trpc.documents.delete.useMutation({
    onSuccess: () => {
      toast.success("Document deleted successfully");
      refetch();
    },
    onError: (error) => {
      toast.error("Failed to delete document", {
        description: error.message,
      });
    },
  });

  const handleSendEmail = (documentId: number, documentType: string) => {
    setSelectedDocument({ id: documentId, type: documentType });
    setEmailDialogOpen(true);
  };

  const handleDelete = (documentId: number, documentTitle: string) => {
    if (confirm(`Are you sure you want to delete "${documentTitle}"?`)) {
      deleteDocumentMutation.mutate({ id: documentId });
    }
  };

  const getDocumentTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      proposal: "bg-blue-100 text-blue-800",
      contract: "bg-purple-100 text-purple-800",
      invoice: "bg-green-100 text-green-800",
      nda: "bg-orange-100 text-orange-800",
      sow: "bg-pink-100 text-pink-800",
      receipt: "bg-cyan-100 text-cyan-800",
    };
    return colors[type.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-4xl font-bold">My Documents</h1>
        <p className="text-muted-foreground mt-2">View, download, and share your generated documents</p>
      </div>

      {/* Documents List */}
      {!documents || documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No documents yet</h3>
            <p className="text-muted-foreground text-center mb-6">
              Start by generating your first document from the dashboard
            </p>
            <Link href="/dashboard">
              <Button>
                <FileText className="mr-2 h-4 w-4" />
                Generate Document
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((document) => (
            <Card key={document.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Badge className={getDocumentTypeColor(document.type)} variant="secondary">
                      {document.type.toUpperCase()}
                    </Badge>
                    <CardTitle className="mt-2 line-clamp-2">{document.title}</CardTitle>
                    <CardDescription className="mt-1">
                      Created {new Date(document.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  {/* View Document Button */}
                  {document.s3Url && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => window.open(document.s3Url || "", "_blank")}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Document
                    </Button>
                  )}

                  {/* Download Button */}
                  {document.s3Url && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        const link = window.document.createElement("a");
                        link.href = document.s3Url || "";
                        link.download = `${document.title}.pdf`;
                        link.click();
                      }}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  )}

                  {/* Send Email Button */}
                  <Button
                    className="w-full bg-amber-600 hover:bg-amber-700"
                    onClick={() => handleSendEmail(document.id, document.type)}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Send via Email
                  </Button>

                  {/* Delete Button */}
                  <Button
                    variant="outline"
                    className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(document.id, document.title)}
                    disabled={deleteDocumentMutation.isPending}
                  >
                    {deleteDocumentMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Send Email Dialog */}
      {selectedDocument && (
        <SendEmailDialog
          open={emailDialogOpen}
          onOpenChange={setEmailDialogOpen}
          documentId={selectedDocument.id}
          documentType={selectedDocument.type}
        />
      )}
    </div>
  );
}
