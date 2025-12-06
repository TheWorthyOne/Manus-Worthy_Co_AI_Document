import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PenTool, ArrowLeft, Plus, Edit, Trash2, FileText, Star, Copy } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type DocumentType = "proposal" | "contract" | "invoice" | "nda" | "sow" | "receipt";

export default function Templates() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const { data: templates, isLoading, refetch } = trpc.documentTemplates.list.useQuery();
  const deleteMutation = trpc.documentTemplates.delete.useMutation();
  const updateMutation = trpc.documentTemplates.update.useMutation();

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Template deleted successfully");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete template");
    }
  };

  const handleEdit = (template: any) => {
    setEditingTemplate(template);
    setIsEditDialogOpen(true);
  };

  const handleUpdateTemplate = async () => {
    if (!editingTemplate) return;

    try {
      await updateMutation.mutateAsync({
        id: editingTemplate.id,
        name: editingTemplate.name,
        description: editingTemplate.description,
        isDefault: editingTemplate.isDefault,
      });
      toast.success("Template updated successfully");
      setIsEditDialogOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to update template");
    }
  };

  const handleUseTemplate = (template: any) => {
    // Navigate to document generation page with template data
    setLocation(`/generate/${template.documentType}?templateId=${template.id}`);
  };

  const getDocumentTypeLabel = (type: DocumentType) => {
    const labels: Record<DocumentType, string> = {
      proposal: "Proposal",
      contract: "Contract",
      invoice: "Invoice",
      nda: "NDA",
      sow: "Statement of Work",
      receipt: "Receipt",
    };
    return labels[type];
  };

  const getDocumentTypeColor = (type: DocumentType) => {
    const colors: Record<DocumentType, string> = {
      proposal: "bg-blue-100 text-blue-800",
      contract: "bg-green-100 text-green-800",
      invoice: "bg-purple-100 text-purple-800",
      nda: "bg-orange-100 text-orange-800",
      sow: "bg-pink-100 text-pink-800",
      receipt: "bg-cyan-100 text-cyan-800",
    };
    return colors[type];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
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
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading templates...</div>
        </div>
      </div>
    );
  }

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

        <div className="mb-8">
          <h1 className="text-4xl font-brand font-bold text-amber-900 mb-2">My Templates</h1>
          <p className="text-lg text-neutral-600">
            Save and reuse your favorite document configurations
          </p>
          <Badge className="mt-2 bg-amber-600">Pro Feature</Badge>
        </div>

        {!templates || templates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-16 w-16 text-neutral-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No templates yet</h3>
              <p className="text-neutral-600 mb-6">
                Create your first template by generating a document and clicking "Save as Template"
              </p>
              <Link href="/dashboard">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Generate Document
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getDocumentTypeColor(template.documentType)}>
                          {getDocumentTypeLabel(template.documentType)}
                        </Badge>
                        {template.isDefault && (
                          <Badge variant="outline" className="text-amber-600 border-amber-600">
                            <Star className="h-3 w-3 mr-1 fill-amber-600" />
                            Default
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      {template.description && (
                        <CardDescription className="mt-2">{template.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-neutral-600 mb-4">
                    <span>Used {template.usageCount} times</span>
                    <span>{new Date(template.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleUseTemplate(template)}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Use Template
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(template)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Template?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{template.name}". This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(template.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Template Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
            <DialogDescription>Update your template details</DialogDescription>
          </DialogHeader>
          {editingTemplate && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="template-name">Template Name</Label>
                <Input
                  id="template-name"
                  value={editingTemplate.name}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="template-description">Description (Optional)</Label>
                <Textarea
                  id="template-description"
                  value={editingTemplate.description || ""}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, description: e.target.value })
                  }
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="template-default"
                  checked={editingTemplate.isDefault}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, isDefault: e.target.checked })
                  }
                  className="rounded"
                />
                <Label htmlFor="template-default" className="cursor-pointer">
                  Set as default template for {getDocumentTypeLabel(editingTemplate.documentType)}
                </Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTemplate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
