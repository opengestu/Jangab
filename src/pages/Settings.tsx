import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { BackButton } from "@/components/ui/back-button";
import { User } from "lucide-react";
import { useAuth } from "@/components/auth/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fromDbEducationYear, toDbEducationYear } from "@/utils/educationNormalization";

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

export default function Settings() {
  const isMobile = useIsMobile();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  // Etats issus des champs d'inscription
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [region, setRegion] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [educationYear, setEducationYear] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companySector, setCompanySector] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const profileType = (user?.user_metadata?.profile as string) || "student";

  const regions = [
    "Dakar",
    "Diourbel",
    "Fatick",
    "Kaffrine",
    "Kaolack",
    "Kédougou",
    "Kolda",
    "Louga",
    "Matam",
    "Saint-Louis",
    "Sédhiou",
    "Tambacounda",
    "Thiès",
    "Ziguinchor"
  ];

  const availableYears = useMemo(() => {
    switch (educationLevel) {
      case "collège":
        return ["6eme", "5eme", "4eme", "3eme"];
      case "lycée":
        return [
          "seconde_s", 
          "seconde_l", 
          "premiere_s2", 
          "premiere_l2", 
          "premiere_lprime", 
          "terminale_s2", 
          "terminale_l2", 
          "terminale_lprime"
        ];
      case "université":
        return ["licence1", "licence2", "licence3", "master1", "master2"];
      default:
        return [] as string[];
    }
  }, [educationLevel]);

  // Charger données d'inscription depuis les metadata
  useEffect(() => {
    if (!user) return;
    const md = user.user_metadata || {};
    setFirstName(md.first_name || "");
    setLastName(md.last_name || "");
    setPhone(md.phone || "");
    setGender(md.gender || "");
    setRegion(md.region || "");
  setEducationLevel(md.education_level || "");
  // Convert stored DB format back to UI codes for selects
  setEducationYear(fromDbEducationYear(md.education_year));
    setCompanyName(md.company_name || "");
    setCompanySector(md.company_sector || "");
    setCompanyDescription(md.company_description || "");
  }, [user]);

  // Fonction de déconnexion
  const handleSignOut = async () => {
    try {
      await signOut();
      // Le toast est géré dans AuthProvider
      navigate("/");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      // Le toast d'erreur est géré dans AuthProvider
    }
  };

  // Sauvegarder uniquement les champs soumis à l'inscription
  const handleSaveProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        first_name: firstName,
        last_name: lastName,
        phone,
        gender,
        region,
        profile: profileType
      };

      if (profileType === "student") {
        payload["education_level"] = educationLevel;
        // Normalize to DB format before saving in user metadata
        payload["education_year"] = toDbEducationYear(educationYear);
      }

      if (profileType === "company") {
        payload["company_name"] = companyName;
        payload["company_sector"] = companySector;
        payload["company_description"] = companyDescription;
      }

      const { error } = await supabase.auth.updateUser({
        data: payload
      });
      if (error) throw error;
      toast.success("Informations mises à jour");
    } catch (e) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const err = e as any;
      console.error("Update settings error:", err);
      toast.error("Impossible de sauvegarder les modifications");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container mx-auto py-4 sm:py-6 px-4 md:px-6 lg:px-8 ${isMobile ? 'pb-20' : ''}`}>
      <div className="mb-4">
        <BackButton to="/dashboard" className="mb-4" />
      </div>
      
      <div className="mb-6 sm:mb-8">
        <h1 className={`${isMobile ? 'text-xl sm:text-2xl' : 'text-3xl'} font-semibold mb-1 sm:mb-2`}>
          Paramètres
        </h1>
        <p className={`${isMobile ? 'text-xs sm:text-sm' : 'text-base'} text-muted-foreground`}>
          Gérez vos préférences et paramètres d'application
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>Profil</CardTitle>
            </div>
            <CardDescription className={`${isMobile ? 'text-xs' : 'text-sm'}`}>
              Modifiez uniquement les informations fournies lors de l'inscription
            </CardDescription>
          </CardHeader>
          <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Adresse email</Label>
                <Input id="email" type="email" value={user?.email || ""} disabled className="bg-muted" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Genre</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez votre genre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculin">Masculin</SelectItem>
                      <SelectItem value="féminin">Féminin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Région</Label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez votre région" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 overflow-y-auto">
                    {regions.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {profileType === "student" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Niveau d'études</Label>
                    <Select value={educationLevel} onValueChange={setEducationLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez votre niveau" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="collège">Collège</SelectItem>
                        <SelectItem value="lycée">Lycée</SelectItem>
                        <SelectItem value="université">Université</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Classe</Label>
                    <Select value={educationYear} onValueChange={setEducationYear}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez votre classe" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableYears.map((y) => (
                          <SelectItem key={y} value={y}>{getYearLabel(y)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {profileType === "company" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nom de l'entreprise</Label>
                    <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Secteur d'activité</Label>
                    <Select value={companySector} onValueChange={setCompanySector}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un secteur" />
                      </SelectTrigger>
                      <SelectContent>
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
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optionnel)</Label>
                    <textarea
                      value={companyDescription}
                      onChange={(e) => setCompanyDescription(e.target.value)}
                      className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      placeholder="Décrivez brièvement l'entreprise"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleSaveProfile} disabled={loading}>
                  {loading ? "Enregistrement..." : "Sauvegarder les modifications"}
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleSignOut}
                  className="flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Se déconnecter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
