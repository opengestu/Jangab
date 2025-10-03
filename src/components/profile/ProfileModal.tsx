import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, User, Mail, MapPin, Camera, Save, Edit3, LogOut } from "lucide-react";
import { toast } from "sonner";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    gender: string;
    role: string;
    bio: string;
    specialties: string[];
    sector: string;
    region: string;
  };
  onSave: (updatedProfile: ProfileModalProps['userProfile']) => void;
  onLogout: () => void;
}

export default function ProfileModal({ isOpen, onClose, userProfile, onSave, onLogout }: ProfileModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(userProfile);

  useEffect(() => {
    setEditedProfile(userProfile);
  }, [userProfile]);

  const handleSave = () => {
    onSave(editedProfile);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedProfile(userProfile);
    toast.info("Modifications annulées");
  };

  const handleInputChange = (field: keyof typeof editedProfile, value: string | string[]) => {
    setEditedProfile(prev => ({ ...prev, [field]: value }));
  };

  const addSpecialty = () => {
    const newSpecialty = prompt("Nouvelle spécialité:");
    if (newSpecialty && !editedProfile.specialties.includes(newSpecialty)) {
      handleInputChange('specialties', [...editedProfile.specialties, newSpecialty]);
    }
  };

  const removeSpecialty = (specialtyToRemove: string) => {
    handleInputChange('specialties', editedProfile.specialties.filter(s => s !== specialtyToRemove));
  };

  if (!isOpen) return null;

  const fullName = `${editedProfile.firstName} ${editedProfile.lastName}`.trim();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <CardTitle>Profil</CardTitle>
                {!isEditing && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} title="Modifier le profil" className="ml-2">
                    <Edit3 className="w-4 h-4 mr-1" /> Modifier
                  </Button>
                )}
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Fermer le profil"><X /></button>
            </CardHeader>
          <CardContent className="space-y-6">
            {/* Avatar Section */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-white font-semibold text-2xl bg-gradient-to-br from-blue-500 to-purple-600">
                  {editedProfile.firstName?.[0] || 'U'}
                </div>
                {isEditing && (
                  <button 
                    className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1 hover:bg-blue-600"
                    title="Changer la photo de profil"
                    aria-label="Changer la photo de profil"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="flex gap-2">
                    <input
                      value={editedProfile.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="text-xl font-semibold border rounded px-2 py-1 w-full"
                      placeholder="Prénom"
                      aria-label="Prénom"
                    />
                    <input
                      value={editedProfile.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="text-xl font-semibold border rounded px-2 py-1 w-full"
                      placeholder="Nom"
                      aria-label="Nom"
                    />
                  </div>
                ) : (
                  <h2 className="text-xl font-semibold">{fullName}</h2>
                )}
                 <Badge variant="outline" className="text-green-600 border-green-600 mt-1">
                  {editedProfile.role || 'Enseignant/Formateur'}
                </Badge>
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Mail className="w-4 h-4" /> Email
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={editedProfile.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full border rounded px-3 py-2 mt-1"
                    placeholder="votre@email.com"
                    aria-label="Adresse email"
                  />
                ) : (
                  <p className="text-gray-600 mt-1">{editedProfile.email}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <User className="w-4 h-4" /> Téléphone
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editedProfile.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full border rounded px-3 py-2 mt-1"
                    placeholder="Numéro de téléphone"
                    aria-label="Téléphone"
                  />
                ) : (
                  <p className="text-gray-600 mt-1">{editedProfile.phone}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <User className="w-4 h-4" /> Genre
                </label>
                {isEditing ? (
                  <select
                    value={editedProfile.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full border rounded px-3 py-2 mt-1"
                    aria-label="Genre"
                  >
                    <option value="">Sélectionner</option>
                    <option value="masculin">Masculin</option>
                    <option value="féminin">Féminin</option>
                  </select>
                ) : (
                  <p className="text-gray-600 mt-1">{editedProfile.gender}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> Région
                </label>
                {isEditing ? (
                  <input
                    value={editedProfile.region}
                    onChange={(e) => handleInputChange('region', e.target.value)}
                    className="w-full border rounded px-3 py-2 mt-1"
                    placeholder="Région"
                    aria-label="Région"
                  />
                ) : (
                  <p className="text-gray-600 mt-1">{editedProfile.region}</p>
                )}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                <User className="w-4 h-4" /> Bio
              </label>
              {isEditing ? (
                <textarea
                  value={editedProfile.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full border rounded px-3 py-2 mt-1"
                  placeholder="Décrivez-vous en quelques mots..."
                  aria-label="Bio"
                  rows={3}
                />
              ) : (
                <p className="text-gray-600 mt-1">{editedProfile.bio}</p>
              )}
            </div>

            {/* Specialties */}
            <div>
              <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                <Edit3 className="w-4 h-4" /> Spécialités
              </label>
              <div className="flex flex-wrap gap-2 mt-1">
                {editedProfile.specialties.map((specialty) => (
                  <Badge
                    key={specialty}
                    className="relative"
                  >
                    {specialty}
                    {isEditing && (
                      <button
                        onClick={() => removeSpecialty(specialty)}
                        className="ml-1 text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    )}
                  </Badge>
                ))}
                {isEditing && (
                  <Button variant="outline" size="sm" onClick={addSpecialty}>
                    + Ajouter
                  </Button>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex gap-2 pt-4 border-t">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="w-4 h-4 mr-1" />
                  Sauvegarder
                </Button>
                <Button variant="outline" onClick={handleCancel} className="flex-1">
                  Annuler
                </Button>
              </div>
            )}

            {/* Logout Button */}
            <Button variant="destructive" className="w-full mt-4" onClick={onLogout}>
              <LogOut className="mr-3 h-5 w-5" />
              Déconnexion
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
