import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ProfileManager } from "@/utils/profileManager";
import { toDbEducationYear } from "@/utils/educationNormalization";

export const useRegisterForm = () => {
  // Helpers pour l'UI : masquer les champs niveau/classe et le diagnostic pour les non-élèves
  const isStudent = (role: string) => role === "student";
  const shouldShowEducationFields = (role: string) => isStudent(role);
  const shouldShowDiagnostic = (role: string) => isStudent(role);
  const [companyName, setCompanyName] = useState("");
  const [companySector, setCompanySector] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [educationYear, setEducationYear] = useState("");
  const [region, setRegion] = useState("");
  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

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
        return [];
    }
  }, [educationLevel]);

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

  const passwordStrength = () => {
    if (!password) return { strength: "Faible", color: "text-red-500" };
    if (password.length < 6) return { strength: "Faible", color: "text-red-500" };
    if (password.length < 10) return { strength: "Moyen", color: "text-amber-500" };
    return { strength: "Fort", color: "text-green-500" };
  };

  const handleRegister = async (e: React.FormEvent, profile: string = "student") => {
    e.preventDefault();
    try {
      // Validation des champs
      if (!firstName || !lastName || !email || !password || !phone || !gender || !region) {
        toast.error("Veuillez remplir tous les champs obligatoires");
        return;
      }
      if (profile === "company" && !companyName) {
        toast.error("Veuillez renseigner le nom de l'entreprise");
        return;
      }
      // Seuls les élèves doivent remplir niveau et classe
      if (profile === "student" && (!educationLevel || !educationYear)) {
        toast.error("Veuillez remplir votre niveau d'étude et classe");
        return;
      }

      if (!agreeTerms) {
        toast.error("Veuillez accepter les termes et conditions");
        return;
      }

      if (password.length < 6) {
        toast.error("Le mot de passe doit contenir au moins 6 caractères");
        return;
      }

      // Valider le format du numéro de téléphone
      const phoneRegex = /^\d{9,10}$/;
      if (!phoneRegex.test(phone)) {
        toast.error("Format du numéro de téléphone invalide");
        return;
      }

      setIsLoading(true);

      console.log("Tentative d'inscription avec les données:", {
        email,
        first_name: firstName,
        last_name: lastName,
        phone,
        gender,
        profile,
        ...(profile === "company" ? { company_name: companyName } : {}),
        education_level: educationLevel,
        education_year: educationYear,
        region
      });

      // URL de redirection (peut être désactivée en fallback)
      const siteUrl = window.location.origin;
      const redirectUrl = `${siteUrl}/login`;
      console.log("URL de redirection pour confirmation:", redirectUrl);

      // Préparer toutes les métadonnées (appliquées après si session active)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const fullMeta: Record<string, any> = {
        first_name: firstName,
        last_name: lastName,
        phone,
        gender,
        profile,
        region,
        bio,
        specialties
      };
      if (profile === "company") fullMeta.company_name = companyName;
      if (profile === "student") {
        fullMeta.education_level = educationLevel;
        fullMeta.education_year = toDbEducationYear(educationYear);
      }

      // 1) Tentative d'inscription SANS redirect ni metadata (chemin le plus simple)
      const primary = await supabase.auth.signUp({ email, password });

      // Fallback 2) réessayer sans redirect si 500
      let data = primary.data;
      let error = primary.error;
      if (error && (error.message?.toLowerCase().includes('database error') || (error as unknown as { status?: number }).status === 500)) {
        console.warn('⚠️ Fallback signup: retry with redirect (still no metadata)');
        const retry = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl }
        });
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        console.error("Erreur d'inscription:", {
          message: error.message,
          name: (error as unknown as { name?: string }).name,
          status: (error as unknown as { status?: number }).status,
          code: (error as unknown as { code?: string }).code,
        });

        if (error.message.includes("already registered")) {
          toast.error("Cette adresse email est déjà utilisée");
        } else if (error.message.includes("Email not confirmed")) {
          toast.error("Veuillez confirmer votre email avant de vous connecter");
        } else if (error.message.includes("password")) {
          toast.error("Le mot de passe ne respecte pas les critères de sécurité");
        } else if ((error as unknown as { status?: number }).status === 500 || error.message.toLowerCase().includes('database error')) {
          toast.error("Erreur serveur Supabase. Réessayez dans un instant ou via 'Continuer avec Google'.");
        } else {
          toast.error(error.message || "Erreur lors de la création du compte");
        }
        setIsLoading(false);
      } else {
        console.log("Inscription réussie:", data);
        toast.success("Compte créé avec succès! Veuillez vérifier votre email pour activer votre compte.");
        setEmailSent(true);

        // Si une session est active (confirmation auto en dev), mettre à jour les metadata maintenant
        if (data?.session) {
          try {
            const { error: metaErr } = await supabase.auth.updateUser({ data: fullMeta });
            if (metaErr) console.warn('⚠️ Impossible de mettre à jour les metadata immédiatement:', metaErr.message);
          } catch (e) {
            console.warn('⚠️ updateUser metadata a échoué:', e);
          }
        } else {
          // Sinon, stocker temporairement pour application après première connexion
          try {
            sessionStorage.setItem('pendingUserMeta', JSON.stringify(fullMeta));
          // eslint-disable-next-line no-empty
          } catch {}
        }

        // Création du profil dans la table spécialisée seulement si session active (sinon RLS bloquera)
        if (data?.user && data?.session) {
          try {
            const baseData = {
              id: data.user.id,
              full_name: `${firstName} ${lastName}`.trim() || '',
              first_name: firstName || '',
              last_name: lastName || '',
              phone_number: phone || '', // ← TÉLÉPHONE SAUVEGARDÉ ICI !
              gender: gender || '',
              bio: bio || '',
              specialties: specialties || []
            };

            console.log('Création du profil pour:', profile, 'avec données:', baseData);

            if (profile === "student") {
              const studentData = {
                ...baseData,
                education_level: educationLevel || '',
                // Persist DB-normalized value
                education_year: toDbEducationYear(educationYear) || '',
                learning_preferences: {},
                assessment_completed: false
              };
              console.log('📚 Création du profil étudiant dans student_profiles:', studentData);
              console.log('📚 education_year (UI):', educationYear, '-> (DB):', toDbEducationYear(educationYear));
              
              try {
                await ProfileManager.createStudentProfile(studentData);
                console.log('✅ Profil étudiant créé avec succès');
              } catch (profileError) {
                console.error('❌ ERREUR lors de la création du profil étudiant:', profileError);
                console.error('❌ Détails de l\'erreur:', JSON.stringify(profileError, null, 2));
                throw profileError;
              }
              
            } else if (profile === "company") {
              const companyData = {
                id: data.user.id,
                full_name: `${firstName} ${lastName}`.trim() || '',
                first_name: firstName || '',
                last_name: lastName || '',
                phone_number: phone || '',
                gender: gender || '',
                bio: bio || '',
                // Note: specialties retiré car pas dans la structure company_profiles
                company_name: companyName || '',
                company_sector: companySector || '',
                company_description: companyDescription || '',
                company_location: region || '',
                company_contact_email: email || '',
                company_contact_phone: phone || '',
                is_verified_company: false
              };
              console.log('🏢 Création du profil entreprise dans company_profiles:', companyData);
              
              // Déboguer la table company_profiles avant insertion
              const debugResult = await ProfileManager.debugCompanyProfiles();
              console.log('🔍 Résultat du débogage company_profiles:', debugResult);
              
              if (!debugResult.accessible) {
                console.error('❌ Impossible d\'accéder à la table company_profiles');
                throw new Error('Table company_profiles inaccessible: ' + debugResult.error?.message);
              }
              
              await ProfileManager.createCompanyProfile(companyData);
              
            } else if (profile === "teacher" || profile === "enseignant" || profile === "formateur") {
              const teacherData = {
                ...baseData,
                teaching_experience: 0,
                certifications: [],
                subjects_taught: [],
                rating: 0.0,
                total_students: 0
              };
              console.log('👨‍🏫 Création du profil enseignant dans teacher_profiles:', teacherData);
              await ProfileManager.createTeacherProfile(teacherData);
            }

            console.log('Profil créé avec succès dans la table spécialisée');
          } catch (err) {
            console.error('Erreur lors de la création du profil:', err);
            
            // Log complet de l'erreur pour diagnostic
            console.error('Type d\'erreur:', typeof err);
            console.error('Message d\'erreur:', err instanceof Error ? err.message : 'Erreur inconnue');
            console.error('Stack trace:', err instanceof Error ? err.stack : 'Pas de stack');
            console.error('Objet erreur complet:', err);
            
            // Messages d'erreur spécifiques selon le type d'erreur
            if (err instanceof Error) {
              if (err.message.includes('permission denied') || err.message.includes('RLS')) {
                toast.error('Erreur de permissions : Vérifiez les politiques RLS');
              } else if (err.message.includes('foreign key')) {
                toast.error('Erreur de clé étrangère : Problème avec l\'ID utilisateur');
              } else if (err.message.includes('relation') && err.message.includes('does not exist')) {
                toast.error('Erreur : Table de profil spécialisée manquante');
              } else if (err.message.includes('duplicate key')) {
                toast.error('Erreur : Profil déjà existant pour cet utilisateur');
              } else {
                toast.error(`Erreur lors de la création du profil: ${err.message}`);
              }
            } else {
              toast.error('Erreur lors de la création du profil (type inconnu)');
            }
            
            // TEMPORAIRE: Ne pas bloquer l'inscription même en cas d'erreur de profil
            console.warn('⚠️ TEMPORAIRE: Inscription réussie malgré l\'erreur de profil');
          }
        }

        // Si la confirmation automatique est activée dans Supabase (pour le développement)
        if (data?.user && data.user.email_confirmed_at) {
          // Seuls les élèves sont redirigés vers le diagnostic (ex: /learning-style-diagnostic ou /selection-matieres)
          if (profile === "student") {
            console.log("Email déjà confirmé, redirection vers le diagnostic");
            setTimeout(() => {
              navigate("/learning-style-diagnostic");
            }, 1000);
          } else {
            // Enseignants et entreprises vont directement au dashboard sans diagnostic
            console.log("Email déjà confirmé, redirection directe au dashboard");
            setTimeout(() => {
              navigate("/dashboard");
            }, 1000);
          }
        }
      }
    } catch (err) {
      setIsLoading(false);
      toast.error("Erreur inattendue lors de l'inscription");
    }
  };

  return {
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
  setCompanyDescription
  ,
  shouldShowEducationFields,
  shouldShowDiagnostic
  };
};
