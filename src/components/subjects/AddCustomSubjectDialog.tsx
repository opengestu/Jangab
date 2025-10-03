
import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getPriorityInfo } from "./PriorityBadge";

interface AddCustomSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (subject: { 
    name: string; 
    description?: string; 
    priority?: 'high' | 'medium' | 'low' 
  }) => void;
  isLoading?: boolean;
  showPrioritySelection?: boolean;
}

export function AddCustomSubjectDialog({ 
  open, 
  onOpenChange, 
  onAdd,
  isLoading = false,
  showPrioritySelection = false
}: AddCustomSubjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError("Le nom de la matière est requis");
      return;
    }
    
    setError("");
    onAdd({
      name: name.trim(),
      description: description.trim() || undefined,
      priority: showPrioritySelection ? priority : undefined
    });
    
    // Don't reset form here - it will be reset after the dialog closes
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isLoading) {
      onOpenChange(newOpen);
      if (!newOpen) {
        // Reset form when dialog closes
        setName("");
        setDescription("");
        setPriority('medium');
        setError("");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Ajouter une nouvelle matière</DialogTitle>
            <DialogDescription>
              Créez une matière personnalisée pour vos sessions d'étude.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className={error ? "text-destructive" : ""}>
                Nom de la matière<span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (e.target.value.trim()) setError("");
                }}
                placeholder="Ex: Programmation Java"
                required
                className={error ? "border-destructive ring-destructive" : ""}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Description (facultative)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Pour le cours avancé en ligne"
                className="resize-none"
                rows={3}
              />
            </div>

            {showPrioritySelection && (
              <div className="grid gap-2">
                <Label>Priorité</Label>
                <RadioGroup 
                  value={priority}
                  onValueChange={(value: 'high' | 'medium' | 'low') => setPriority(value)}
                >
                  {['high', 'medium', 'low'].map((priorityLevel) => {
                    const info = getPriorityInfo(priorityLevel);
                    return (
                      <div key={priorityLevel} className="flex items-center space-x-2">
                        <RadioGroupItem value={priorityLevel} id={priorityLevel} />
                        <Label 
                          htmlFor={priorityLevel} 
                          className={`font-normal px-2 py-1 rounded-full text-xs ${info.className}`}
                        >
                          {info.label}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !name.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Ajout en cours...
                </>
              ) : (
                "Ajouter"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
