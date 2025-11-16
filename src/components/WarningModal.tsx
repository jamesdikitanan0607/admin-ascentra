import { useState } from 'react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface WarningModalProps {
  user: any;
  onClose: () => void;
}

export function WarningModal({ user, onClose }: WarningModalProps) {
  const [severity, setSeverity] = useState('low');
  const [type, setType] = useState('');
  const [message, setMessage] = useState('');

  const warningTemplates = {
    spam: 'Your account has been flagged for posting spam content. Please review our community guidelines.',
    inappropriate: 'Your recent post/comment contains inappropriate content that violates our community standards.',
    harassment: 'You have been reported for harassment. This behavior is not tolerated in our community.',
    misinformation: 'You have shared misleading or false information. Please ensure all shared content is accurate.',
  };

  const handleTemplateSelect = (template: string) => {
    setType(template);
    setMessage(warningTemplates[template as keyof typeof warningTemplates]);
  };

  const handleIssue = () => {
    // Issue warning logic here
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>Issue Warning</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-[#f39c12]/10 border border-[#f39c12]/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertIcon className="w-5 h-5 text-[#f39c12] mt-0.5" />
              <div>
                <p className="text-[#f39c12]">Issuing warning to: <strong>{user.name}</strong></p>
                <p className="text-[#757575] mt-1">Current warnings: {user.warnings}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="severity">Severity Level</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="type">Warning Type</Label>
              <Select value={type} onValueChange={handleTemplateSelect}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="misinformation">Misinformation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="message">Warning Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter warning message..."
              className="mt-1 min-h-32"
            />
            <p className="text-[#757575] mt-1">This message will be sent to the user via email and in-app notification.</p>
          </div>

          <div className="bg-[#FAFAFA] rounded-lg p-4 border border-[#E0E0E0]">
            <h3 className="mb-2">Actions after issuing warning</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-[#E0E0E0]" />
                <span className="text-[#757575]">Send email notification</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-[#E0E0E0]" />
                <span className="text-[#757575]">Suspend account if total warnings exceed 3</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-[#E0E0E0]" />
                <span className="text-[#757575]">Remove flagged content</span>
              </label>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={handleIssue}
            className="bg-[#f39c12] hover:bg-[#e67e22] text-white rounded-lg"
          >
            Issue Warning
          </Button>
        </div>
      </div>
    </div>
  );
}

function XIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </svg>
  );
}

function AlertIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
      <path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  );
}
