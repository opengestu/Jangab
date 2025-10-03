import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Edit, Save, User, Mail, Briefcase, FileText, Plus, Trash2, LogOut } from "lucide-react";

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  bio: string;
  specialties: string[];
  sector?: string;
  region?: string;
}


interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSave: (profile: UserProfile) => void;
  onLogout?: () => void;
}

export default function ProfileModal({ isOpen, onClose, userProfile, onSave, onLogout }: ProfileModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(userProfile);
  const [newSpecialty, setNewSpecialty] = useState("");

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(editedProfile);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProfile(userProfile);
    setIsEditing(false);
  };

  const addSpecialty = () => {
    if (newSpecialty.trim() && !editedProfile.specialties.includes(newSpecialty.trim())) {
      setEditedProfile({
        ...editedProfile,
        specialties: [...editedProfile.specialties, newSpecialty.trim()]
      });
      setNewSpecialty("");
    }
  };

  const removeSpecialty = (index: number) => {
    setEditedProfile({
      ...editedProfile,
      specialties: editedProfile.specialties.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto relative">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Profil Utilisateur</span>
              </CardTitle>
              <div className="flex space-x-2">
                {!isEditing && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Photo de profil placeholder */}
            <div className="flex justify-center">
              <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="h-12 w-12 text-white" />
              </div>
            </div>

            {/* Informations de base */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Prénom</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.firstName}
                      onChange={(e) => setEditedProfile({ ...editedProfile, firstName: e.target.value })}
                      className="w-full mt-1 p-2 border rounded-lg"
                      placeholder="Votre prénom"
                      aria-label="Prénom"
                    />
                  ) : (
                    <p className="mt-1 text-gray-900">{userProfile.firstName}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Nom</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.lastName}
                      onChange={(e) => setEditedProfile({ ...editedProfile, lastName: e.target.value })}
                      className="w-full mt-1 p-2 border rounded-lg"
                      placeholder="Votre nom"
                      aria-label="Nom"
                    />
                  ) : (
                    <p className="mt-1 text-gray-900">{userProfile.lastName}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={editedProfile.email}
                    onChange={(e) => setEditedProfile({ ...editedProfile, email: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-lg"
                    placeholder="votre.email@example.com"
                    aria-label="Adresse email"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.email}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                  <Briefcase className="h-4 w-4" />
                  <span>Rôle</span>
                </label>
                {isEditing ? (
                  <select
                    value={editedProfile.role}
                    onChange={(e) => setEditedProfile({ ...editedProfile, role: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-lg"
                    aria-label="Rôle"
                  >
                    <option value="Enseignant">Enseignant</option>
                    <option value="Entreprise">Entreprise</option>
                    <option value="Étudiant">Étudiant</option>
                  </select>
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.role}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>Biographie</span>
                </label>
                {isEditing ? (
                  <textarea
                    value={editedProfile.bio}
                    onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-lg"
                    rows={3}
                    placeholder="Décrivez votre parcours et expertise..."
                    aria-label="Biographie"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.bio}</p>
                )}
              </div>
            </div>

            {/* Secteur d'activité et Région */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Secteur d'activité</label>
                <p className="text-gray-900 mb-2">{userProfile.sector || "Non renseigné"}</p>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Région</label>
                <p className="text-gray-900 mb-2">{userProfile.region || "Non renseignée"}</p>
              </div>
            </div>

            {/* Spécialités */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-3 block">
                Spécialités / Domaines d'expertise
              </label>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {(isEditing ? editedProfile.specialties : userProfile.specialties).map((specialty, index) => (
                  <div key={index} className="flex items-center">
                    <Badge variant="secondary" className="flex items-center space-x-1">
                      <span>{specialty}</span>
                      {isEditing && (
                        <button
                          onClick={() => removeSpecialty(index)}
                          className="ml-1 hover:text-red-500"
                          aria-label={`Supprimer ${specialty}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </Badge>
                  </div>
                ))}
              </div>

              {isEditing && (
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addSpecialty()}
                    className="flex-1 p-2 border rounded-lg"
                    placeholder="Ajouter une spécialité..."
                    aria-label="Nouvelle spécialité"
                  />
                  <Button onClick={addSpecialty} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Actions */}
            {isEditing && (
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button variant="outline" onClick={handleCancel}>
                  Annuler
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        {/* Bouton de déconnexion en bas du modal */}
        {onLogout && (
          <div className="flex justify-center mt-6 mb-4">
            <Button variant="destructive" onClick={onLogout} className="flex items-center gap-2 px-6">
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
