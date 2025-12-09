import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Mail, Send } from "lucide-react";

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: number;
  documentType: string;
}

export function SendEmailDialog({ open, onOpenChange, documentId, documentType }: SendEmailDialogProps) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [subject, setSubject] = useState(`Your ${documentType} from Worthy & Co.`);
  const [message, setMessage] = useState(
    `Hi there,\n\nI'm sending you this ${documentType.toLowerCase()} for your review.\n\nPlease let me know if you have any questions.\n\nBest regards`
  );
  const [ccEmails, setCcEmails] = useState("");
  const [bccEmails, setBccEmails] = useState("");

  const sendEmailMutation = trpc.email.send.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Email sent successfully!", {
          description: `Your ${documentType.toLowerCase()} has been sent to ${recipientEmail}`,
        });
        // Reset form
        setRecipientEmail("");
        setRecipientName("");
        setSubject(`Your ${documentType} from Worthy & Co.`);
        setMessage(
          `Hi there,\n\nI'm sending you this ${documentType.toLowerCase()} for your review.\n\nPlease let me know if you have any questions.\n\nBest regards`
        );
        setCcEmails("");
        setBccEmails("");
        onOpenChange(false);
      } else {
        toast.error("Failed to send email", {
          description: data.error || "Please try again later",
        });
      }
    },
    onError: (error) => {
      toast.error("Failed to send email", {
        description: error.message,
      });
    },
  });

  const handleSend = () => {
    if (!recipientEmail) {
      toast.error("Please enter a recipient email address");
      return;
    }

    if (!subject) {
      toast.error("Please enter a subject");
      return;
    }

    if (!message) {
      toast.error("Please enter a message");
      return;
    }

    // Parse CC and BCC emails
    const ccArray = ccEmails
      .split(",")
      .map((email) => email.trim())
      .filter((email) => email.length > 0);
    const bccArray = bccEmails
      .split(",")
      .map((email) => email.trim())
      .filter((email) => email.length > 0);

    sendEmailMutation.mutate({
      documentId,
      recipientEmail,
      recipientName: recipientName || undefined,
      subject,
      message,
      ccEmails: ccArray.length > 0 ? ccArray : undefined,
      bccEmails: bccArray.length > 0 ? bccArray : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-amber-600" />
            <DialogTitle>Send Document via Email</DialogTitle>
          </div>
          <DialogDescription>
            Send this {documentType.toLowerCase()} to your client via email with a custom message
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Recipient Email */}
          <div className="space-y-2">
            <Label htmlFor="recipientEmail">
              Recipient Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="recipientEmail"
              type="email"
              placeholder="client@example.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              required
            />
          </div>

          {/* Recipient Name */}
          <div className="space-y-2">
            <Label htmlFor="recipientName">Recipient Name (Optional)</Label>
            <Input
              id="recipientName"
              type="text"
              placeholder="John Doe"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject">
              Subject <span className="text-red-500">*</span>
            </Label>
            <Input
              id="subject"
              type="text"
              placeholder="Your proposal from Worthy & Co."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">
              Message <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="message"
              placeholder="Enter your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
            />
          </div>

          {/* CC Emails */}
          <div className="space-y-2">
            <Label htmlFor="ccEmails">CC (Optional)</Label>
            <Input
              id="ccEmails"
              type="text"
              placeholder="email1@example.com, email2@example.com"
              value={ccEmails}
              onChange={(e) => setCcEmails(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Separate multiple emails with commas</p>
          </div>

          {/* BCC Emails */}
          <div className="space-y-2">
            <Label htmlFor="bccEmails">BCC (Optional)</Label>
            <Input
              id="bccEmails"
              type="text"
              placeholder="email1@example.com, email2@example.com"
              value={bccEmails}
              onChange={(e) => setBccEmails(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Separate multiple emails with commas</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sendEmailMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sendEmailMutation.isPending}>
            {sendEmailMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send Email
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
