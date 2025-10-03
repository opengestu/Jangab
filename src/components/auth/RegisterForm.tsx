import { useState } from "react";
const PROFILES = [
  { key: "student", label: "Apprenant / Élève" },
  { key: "teacher", label: "Enseignant / Formateur" },
  { key: "company", label: "Entreprise / Partenaire local" },
];

// Fonction pour afficher les libellés corrects des niveaux
const getYearLabel = (year: string): string => {
  const labels: Record<string, string> = {
    "6eme": "6ème",
    "5eme": "5ème",
    "4eme": "4ème",
    "3eme": "3ème",
    // UI codes
    "seconde_s": "Seconde S",
    "seconde_l": "Seconde L",
    "premiere_s2": "Première S2",
    "premiere_l2": "Première L2",
    "premiere_lprime": "Première L'",
    "terminale_s2": "Terminale S2",
    "terminale_l2": "Terminale L2",
    "terminale_lprime": "Terminale L'",
    "licence1": "Licence 1",
    "licence2": "Licence 2",
    "licence3": "Licence 3",
    "master1": "Master 1",
    "master2": "Master 2",
    // DB-normalized codes
    "seconde-s": "Seconde S",
    "seconde-l": "Seconde L",
    "premiere-s2": "Première S2",
    "premiere-l2": "Première L2",
    "premiere-l-prime": "Première L'",
    "terminale-s2": "Terminale S2",
    "terminale-l2": "Terminale L2",
    "terminale-l-prime": "Terminale L'",
    "licence-1": "Licence 1",
    "licence-2": "Licence 2",
    "licence-3": "Licence 3",
    "master-1": "Master 1",
    "master-2": "Master 2",
  };
  return labels[year] || year;
};

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Mail, Lock, User, Phone, UserPlus, MapPin, GraduationCap } from "lucide-react";
import { useRegisterForm } from "@/hooks/useRegisterForm";
import { EmailConfirmationMessage } from "./EmailConfirmationMessage";
import { useEffect } from "react";
export const RegisterForm = () => {
  const [profile, setProfile] = useState("student");
  const [newSpecialty, setNewSpecialty] = useState("");
  const {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    password,
    setPassword,
    phone,
    setPhone,
    gender,
    setGender,
    educationLevel,
    setEducationLevel,
    educationYear,
    setEducationYear,
    region,
    setRegion,
    bio,
    setBio,
    specialties,
    setSpecialties,
    agreeTerms,
    setAgreeTerms,
    isLoading,
    passwordStrength,
    handleRegister,
    emailSent,
    availableYears,
    regions,
    companyName,
    setCompanyName,
    companySector,
    setCompanySector,
    companyDescription,
    setCompanyDescription,
    shouldShowEducationFields
  } = useRegisterForm();
      {/* Champ biographie */}
      <div className="space-y-2">
        <textarea
          placeholder="Décrivez votre parcours, expertise, etc. (optionnel)"
          value={bio}
          onChange={e => setBio(e.target.value)}
          className="w-full rounded-xl border-gray-200 p-3 min-h-[60px]"
        />
      </div>

      {/* Champ spécialités */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Spécialités / Domaines d'expertise (optionnel)</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {specialties.map((spec, idx) => (
            <span key={idx} className="inline-flex items-center bg-gray-100 rounded px-2 py-1 text-xs">
              {spec}
              <button type="button" className="ml-1 text-red-500 hover:text-red-700" onClick={() => setSpecialties(specialties.filter((_, i) => i !== idx))}>&times;</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Ajouter une spécialité"
            value={newSpecialty}
            onChange={e => setNewSpecialty(e.target.value)}
            className="flex-1"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (newSpecialty.trim() && !specialties.includes(newSpecialty.trim())) {
                  setSpecialties([...specialties, newSpecialty.trim()]);
                  setNewSpecialty("");
                }
              }
            }}
          />
          <Button type="button" size="sm" onClick={() => {
            if (newSpecialty.trim() && !specialties.includes(newSpecialty.trim())) {
              setSpecialties([...specialties, newSpecialty.trim()]);
              setNewSpecialty("");
            }
          }}>Ajouter</Button>
        </div>
      </div>
  const {
    strength,
    color
  } = passwordStrength();

  // Sauvegarder l'email pour le processus d'inscription
  useEffect(() => {
    if (emailSent && email) {
      sessionStorage.setItem("pendingSignupEmail", email);
    }
  }, [emailSent, email]);
  if (emailSent) {
    return <EmailConfirmationMessage />;
  }
  return <form onSubmit={e => handleRegister(e, profile)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="relative">
            <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <Input type="text" placeholder="Prénom" value={firstName} onChange={e => setFirstName(e.target.value)} className="rounded-xl h-12 pl-10 border-gray-200" required />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="relative">
            <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <Input type="text" placeholder="Nom" value={lastName} onChange={e => setLastName(e.target.value)} className="rounded-xl h-12 pl-10 border-gray-200" required />
          </div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="relative">
          <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          <Input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="rounded-xl h-12 pl-10 border-gray-200" required />
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="relative">
          <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          <Input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} className="rounded-xl h-12 pl-10 border-gray-200" required />
        </div>
        <div className="flex justify-between items-center text-xs">
          <span>Force du mot de passe:</span>
          <span className={color}>{strength}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="relative">
          <Phone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          <Input type="tel" placeholder="Téléphone" value={phone} onChange={e => setPhone(e.target.value)} className="rounded-xl h-12 pl-10 border-gray-200" required />
        </div>
      </div>

      <div className="space-y-4">
        <Select value={gender} onValueChange={setGender} required>
          <SelectTrigger className="w-full h-12 rounded-xl">
            <SelectValue placeholder="Sélectionnez votre genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Genre</SelectLabel>
              <SelectItem value="masculin">Masculin</SelectItem>
              <SelectItem value="féminin">Féminin</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      {/* Sélecteur de profil (Select) */}
      <div className="space-y-2">
        <label className="block mb-1 font-medium">Profil</label>
        <Select value={profile} onValueChange={setProfile} required>
          <SelectTrigger className="w-full h-12 rounded-xl">
            <SelectValue placeholder="Sélectionnez votre profil" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Profil</SelectLabel>
              {PROFILES.map(p => (
                <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Champs entreprise si profil company */}
      {profile === "company" && (
        <div className="space-y-4">
          <div className="relative">
            <Input 
              type="text" 
              placeholder="Nom de l'entreprise" 
              value={companyName} 
              onChange={e => setCompanyName(e.target.value)} 
              className="rounded-xl h-12 pl-4 border-gray-200" 
              required={profile === "company"} 
            />
          </div>
          
          <div className="relative">
            <Select value={companySector} onValueChange={setCompanySector}>
              <SelectTrigger className="w-full h-12 rounded-xl">
                <SelectValue placeholder="Secteur d'activité" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Secteur d'activité</SelectLabel>
                  <SelectItem value="education">Éducation & Formation</SelectItem>
                  <SelectItem value="informatique">Informatique & Tech</SelectItem>
                  <SelectItem value="sante">Santé & Médical</SelectItem>
                  <SelectItem value="commerce">Commerce & Distribution</SelectItem>
                  <SelectItem value="industrie">Industrie & Manufacturing</SelectItem>
                  <SelectItem value="finance">Finance & Banque</SelectItem>
                  <SelectItem value="agriculture">Agriculture & Agrobusiness</SelectItem>
                  <SelectItem value="transport">Transport & Logistique</SelectItem>
                  <SelectItem value="construction">Construction & BTP</SelectItem>
                  <SelectItem value="telecommunication">Télécommunications</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          
          <div className="relative">
            <textarea
              placeholder="Description de l'entreprise (optionnel)"
              value={companyDescription}
              onChange={e => setCompanyDescription(e.target.value)}
              className="w-full rounded-xl border-gray-200 p-3 min-h-[60px]"
            />
          </div>
        </div>
      )}
      {/* Champs niveau/classe uniquement pour les élèves */}
      {shouldShowEducationFields(profile) && (
        <div className="space-y-4">
          <div className="relative">
            <GraduationCap className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <Select value={educationLevel} onValueChange={setEducationLevel} required>
              <SelectTrigger className="w-full h-12 rounded-xl pl-10">
                <SelectValue placeholder="Sélectionnez votre niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Niveau d'études</SelectLabel>
                  <SelectItem value="collège">Collège</SelectItem>
                  <SelectItem value="lycée">Lycée</SelectItem>
                  <SelectItem value="université">Université</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          {educationLevel && <Select value={educationYear} onValueChange={setEducationYear} required>
              <SelectTrigger className="w-full h-12 rounded-xl">
                <SelectValue placeholder="Sélectionnez votre classe" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Classe</SelectLabel>
                  {availableYears.map(year => <SelectItem key={year} value={year}>
                      {getYearLabel(year)}
                    </SelectItem>)}
                </SelectGroup>
              </SelectContent>
            </Select>}
        </div>
      )}

      <div className="space-y-4">
        <Select value={region} onValueChange={setRegion} required>
          <SelectTrigger className="w-full h-12 rounded-xl">
            <SelectValue placeholder="Sélectionnez votre région" />
          </SelectTrigger>
          <SelectContent className="max-h-60 overflow-y-auto">
            <SelectGroup>
              <SelectLabel>Région</SelectLabel>
              {regions.map(regionName => <SelectItem key={regionName} value={regionName}>
                  {regionName}
                </SelectItem>)}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex items-center space-x-2">
        <Checkbox id="terms" checked={agreeTerms} onCheckedChange={checked => setAgreeTerms(checked as boolean)} />
        <label htmlFor="terms" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          J'accepte les <a href="#" className="text-[#24d0d9] hover:underline">termes et conditions</a>
        </label>
      </div>
      
      <Button type="submit" className="w-full h-12 bg-[#24d0d9] hover:bg-[#20b8c0] rounded-xl text-white font-medium" disabled={isLoading || !agreeTerms}>
        {isLoading ? "Création du compte..." : <>
            <UserPlus className="mr-2 h-5 w-4" />
            Créer mon compte
          </>}
      </Button>
    </form>;
};
