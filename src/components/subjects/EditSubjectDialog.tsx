
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Subject } from "@/types/subject";
import { getPriorityInfo } from "./PriorityBadge";
import { Loader2 } from "lucide-react";

interface EditSubjectDialogProps {
  subject: Subject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updatedSubject: Subject) => void;
}

export function EditSubjectDialog({ 
  subject, 
  open, 
  onOpenChange, 
  onSave 
}: EditSubjectDialogProps) {
  const [editedSubject, setEditedSubject] = useState<Subject>({ ...subject });
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (open) {
      setEditedSubject({ ...subject });
      setIsProcessing(false);
    }
  }, [subject, open]);

  const handleSave = async () => {
    if (isProcessing) return;
    
    try {
      setIsProcessing(true);
      onSave(editedSubject);
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      toast.error("Une erreur est survenue lors de la sauvegarde");
      setIsProcessing(false);
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    if (isProcessing) return;
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(newOpenState) => {
      if (isProcessing && !newOpenState) return;
      onOpenChange(newOpenState);
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Modifier la matière</DialogTitle>
          <DialogDescription>
            Mettez à jour les détails de votre matière ici.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              value={editedSubject.name}
              onChange={(e) => setEditedSubject({ ...editedSubject, name: e.target.value })}
              disabled={isProcessing}
            />
          </div>
          
          <div className="grid gap-2">
            <Label>Priorité</Label>
            <RadioGroup 
              value={editedSubject.priority}
              onValueChange={(value) => 
                setEditedSubject({ 
                  ...editedSubject, 
                  priority: value as 'high' | 'medium' | 'low'
                })
              }
              disabled={isProcessing}
            >
              {['high', 'medium', 'low'].map((priority) => {
                const info = getPriorityInfo(priority);
                return (
                  <div key={priority} className="flex items-center space-x-2">
                    <RadioGroupItem value={priority} id={priority} />
                    <Label 
                      htmlFor={priority} 
                      className={`font-normal px-2 py-1 rounded-full text-xs ${info.className}`}
                    >
                      {info.label}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </div>
          
          <div className="grid gap-2">
            <Label>
              Progression: {editedSubject.progress}%
            </Label>
            <Slider
              value={[editedSubject.progress]}
              min={0}
              max={100}
              step={5}
              onValueChange={(value) => 
                setEditedSubject({ ...editedSubject, progress: value[0] })
              }
              disabled={isProcessing}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isProcessing}>
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={isProcessing}>
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              "Enregistrer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
