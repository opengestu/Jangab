import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Modal générique pour création/modification d'offre
export function OfferModal({ open, onClose, onSave, offer }) {
  const [title, setTitle] = useState(offer?.title || "");
  const [type, setType] = useState(offer?.type || "");
  const [description, setDescription] = useState(offer?.description || "");

  // Types de missions/stages prédéfinis
  const missionTypes = [
    { value: "mission-pratique", label: "Mission Pratique" },
    { value: "stage", label: "Stage" },
    { value: "formation", label: "Formation" }
  ];

  const handleSave = () => {
    onSave({ ...offer, title, type, description });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{offer ? "Modifier l'offre" : "Nouvelle offre"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Input placeholder="Titre" value={title} onChange={e => setTitle(e.target.value)} />
          
          {/* Select pour le type de mission/stage */}
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez le type de mission" />
            </SelectTrigger>
            <SelectContent>
              {missionTypes.map((missionType) => (
                <SelectItem key={missionType.value} value={missionType.value}>
                  {missionType.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSave}>{offer ? "Enregistrer" : "Créer"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Modal de confirmation pour suppression d'offre
export function ConfirmDeleteModal({ open, onClose, onConfirm, label }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmer la suppression</DialogTitle>
        </DialogHeader>
        <p>Voulez-vous vraiment supprimer {label} ?</p>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button variant="destructive" onClick={onConfirm}>Supprimer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Modal fiche candidat
export function CandidateModal({ open, onClose, candidate }) {
  if (!candidate) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Fiche candidat</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div><b>Nom:</b> {candidate.name}</div>
          <div><b>Niveau:</b> {candidate.level}</div>
          <div><b>Compétences:</b> {candidate.skills?.join(', ')}</div>
          <div><b>Note:</b> {candidate.rating}</div>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Fermer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Modal de notation
export function RateCandidateModal({ open, onClose, onRate, candidate }) {
  const [note, setNote] = useState(candidate?.rating || "");
  if (!candidate) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Noter le candidat</DialogTitle>
        </DialogHeader>
        <Input placeholder="Note sur 5" value={note} onChange={e => setNote(e.target.value)} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={() => { onRate(note); onClose(); }}>Noter</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Modal pour atelier/projet
export function WorkshopModal({ open, onClose, onSave, type }) {
  const [title, setTitle] = useState("");
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{type === 'atelier' ? "Proposer un atelier" : "Co-créer un projet"}</DialogTitle>
        </DialogHeader>
        <Input placeholder={type === 'atelier' ? "Titre de l'atelier" : "Titre du projet"} value={title} onChange={e => setTitle(e.target.value)} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={() => { onSave(title); onClose(); }}>{type === 'atelier' ? "Proposer" : "Créer"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
