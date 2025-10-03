import React, { useState, useEffect, useCallback } from "react";
import { LogOut, Home, Users, BookOpen, Building2, Settings, BarChart3, Shield, Bell, User, CheckCircle, AlertTriangle, TrendingUp, FileText, Plus, Trash2, Edit, Upload, File, Download, Eye, Video, Image, CheckSquare, Brain } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useDropzone } from 'react-dropzone';
import { fetchAdminStats, fetchRecentActivities, fetchPendingValidations, Activity, ValidationItem } from '@/utils/adminStats';
import ProfileModal from "@/components/layout/ProfileModal";
import { useAuth } from "@/components/auth/useAuth";
import { useAutoIllustration } from "@/hooks/useAutoIllustration";
import type { Course, RessourceFromDB } from "@/types/course";
import { transformRessourceToCourse } from "@/types/course";

// Etats dynamiques pour l'admin (récupérés depuis Supabase)
const initialStats = {
  totalUsers: 0,
  totalStudents: 0,
  totalTeachers: 0,
  totalCompanies: 0,
  totalCourses: 0,
  pendingValidations: 0,
  activeUsers: 0
};

// (Nettoyage) La génération d'illustration est gérée via le hook useAutoIllustration

const AdminDashboard: React.FC = () => {
  // Authenticated user
  const { user } = useAuth();

  type SmallUser = {
    email?: string;
    user_metadata?: { firstName?: string; lastName?: string };
  } | null;

  const u = user as unknown as SmallUser;

  // Ajout de la fonction d'autorisation admin
  const isAuthorizedAdmin = useCallback(() => {
    const adminSession = localStorage.getItem('admin-session');
    return Boolean(adminSession || (u && u.email && u.email.endsWith('@janglab.admin')));
  }, [u]);

  // Ajout du profil utilisateur local
  const [userProfile, setUserProfile] = useState({
    firstName: u?.user_metadata?.firstName ?? (u?.email ? u.email.split('@')[0] : 'Admin'),
    lastName: u?.user_metadata?.lastName ?? '',
    email: u?.email ?? 'admin@example.com',
    role: 'Admin',
    bio: '',
    specialties: [] as string[]
  });
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("home");
  const [notifications, setNotifications] = useState(7);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  // --- States and handlers required by the form and list (moved up so hooks are unconditional) ---

  // Type pour l'état local du formulaire (peut avoir des champs vides)
  interface CourseFormState {
    id?: number | string;
    titre: string;
    description?: string;
    subject: string;
    level: string;
    chapter_title?: string;
    content?: string;
    type: string;
    file_url?: string | null;
    file_name?: string | null;
    file_size?: number | null;
    created_at?: string;
    category?: string; // Ajout de la catégorie
  }

  const [newCourse, setNewCourse] = useState<CourseFormState>({
    titre: '',
    description: '',
    subject: '',
    level: '',
    chapter_title: '',
    content: '',
    type: 'text',
    category: '' // Initialisation de la catégorie
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [videoMode, setVideoMode] = useState<'manual' | 'upload'>('manual');
  const [isFormValid, setIsFormValid] = useState(false);

  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Existing chapters to let admin add resources into an already-created chapter
  const [existingChapters, setExistingChapters] = useState<string[]>([]);
  const [selectedExistingChapter, setSelectedExistingChapter] = useState<string>('');
  // Mots-clés d'illustration saisis par l'admin pour guider le prompt
  const [illustrationKeywords, setIllustrationKeywords] = useState<string>('');

  // Hook pour la génération automatique d'illustrations
  const { generateIllustrationForResource, isGenerating } = useAutoIllustration();

  useEffect(() => {
    setIsFormValid(Boolean(
      newCourse.titre.trim() && 
      newCourse.subject.trim() && 
      newCourse.level.trim()
    ));
  }, [newCourse.titre, newCourse.subject, newCourse.level]);

  const handleInputChange = (field: keyof CourseFormState, value: string) => {
    setNewCourse((prev) => {
      // Réinitialiser la catégorie si on change de matière
      if (field === 'subject') {
        return { ...prev, [field]: value, category: '' } as CourseFormState;
      }
      // Traiter "none" comme une valeur vide pour la catégorie
      if (field === 'category' && value === 'none') {
        return { ...prev, [field]: '' } as CourseFormState;
      }
      return { ...prev, [field]: value } as CourseFormState;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadedFile(file);
  };

  const clearFile = () => setUploadedFile(null);

  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const { data, error } = await supabase
        .from('ressources')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)
        .returns<RessourceFromDB[]>();
      if (error) throw error;
      
      // Transformer les données de la DB en objets Course
      const ressources = data ?? [];
      const courses = ressources.map(transformRessourceToCourse);
      setCourses(courses);
    } catch (err) {
      console.error('Erreur fetch courses', err);
      toast.error('Impossible de charger les cours');
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  // Fetch distinct chapter_title values from ressources table
  const fetchExistingChapters = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('ressources').select('chapter_title');
      if (error) throw error;
      const list = (data as Array<{ chapter_title?: string | null }> | null) ?? [];
      // Normalize chapter titles (trim) and deduplicate
      const chapters = Array.from(new Set(list.map((r) => (r.chapter_title || '').toString().trim()).filter(ch => ch.length > 0)));
      setExistingChapters(chapters as string[]);
    } catch (err) {
      console.error('Erreur fetch chapters', err);
    }
  }, []);

  useEffect(() => { fetchExistingChapters(); }, [fetchExistingChapters]);

  const handleCreateCourse = async () => {
    try {
      setUploadingFile(true);

      let file_url: string | null = null;
      let file_name: string | null = null;
      let file_size: number | null = null;

      if (uploadedFile) {
        const filePath = `${Date.now()}_${uploadedFile.name}`;
        // Guard against hanging uploads by racing with a timeout
        const uploadPromise = supabase.storage.from('course-files').upload(filePath, uploadedFile);
        const timeoutMs = 5 * 60 * 1000; // 5 minutes
        // Create a timeout result shaped like Supabase response
        const timeoutPromise = new Promise<{ error: unknown }>((resolve) =>
          setTimeout(() => resolve({ error: { message: 'Upload timed out' } }), timeoutMs)
        );

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const uploadResult: any = await Promise.race([uploadPromise, timeoutPromise]);
        if (uploadResult?.error) {
          // Bubble a clearer error message to the catch block
          throw uploadResult.error;
        }

        const { data: urlData } = supabase.storage.from('course-files').getPublicUrl(filePath);
        file_url = urlData?.publicUrl ?? null;
        file_name = uploadedFile.name;
        file_size = uploadedFile.size;
      }

      // Validation des champs requis
      if (!newCourse.titre.trim()) {
        throw new Error('Le titre est requis');
      }
      if (!newCourse.subject.trim()) {
        throw new Error('La matière est requise');
      }
      if (!newCourse.level.trim()) {
        throw new Error('Le niveau est requis');
      }

      // normalize chapter title before inserting (trimmed or null)
      const normalizedChapter = (selectedExistingChapter || newCourse.chapter_title || '').toString().trim();
      const payload: Course = {
        titre: newCourse.titre.trim(),
        description: newCourse.description,
        subject: newCourse.subject.trim(),
        level: newCourse.level.trim(),
        chapter_title: normalizedChapter || null,
        content: newCourse.content,
        type: newCourse.type,
        file_url,
        file_name,
        file_size
      };

      // SOLUTION DÉFINITIVE : Utiliser fonction SQL qui bypasse RLS
      try {
        // Définir le type de retour de la fonction
        type AdminCreateResult = {
          success: boolean;
          id?: string;
          error?: string;
          message?: string;
        };

        // Utiliser la fonction SQL sécurisée avec conversion sécurisée
        const response = await (supabase as unknown as {
          rpc: (name: string, params: Record<string, string | number | boolean | null>) => Promise<{
            data: AdminCreateResult | null;
            error: { message: string } | null;
          }>;
        }).rpc('admin_create_resource', {
          p_titre: payload.titre,
          p_subject: payload.subject,
          p_level: payload.level,
          p_type: payload.type || 'text',
          p_description: payload.description || null,
          p_content: payload.content || null,
          p_file_url: file_url || null,
          p_file_name: file_name || null,
          p_file_size: typeof file_size === 'number' ? file_size : (file_size ? Number(file_size) : null),
          p_file_type: (file_name && typeof file_name === 'string' && file_name.includes('.') ? file_name.split('.').pop() : null) as string | null,
          p_enseignant_id: null,
          p_is_public: true,
          p_chapter_title: payload.chapter_title || null,
          p_chapitre_id: null,
          p_category: newCourse.category || null // Ajout de la catégorie
        });

        const result = response.data;
        const rpcError = response.error;

        if (rpcError) {
          console.error('Erreur RPC:', rpcError);
          throw new Error(`Erreur technique: ${rpcError.message}`);
        }

        // Vérifier le résultat de la fonction
        if (result && result.success) {
          toast.success(`✅ Cours créé avec succès (ID: ${result.id})`);
          console.log('✅ Ressource créée:', result);
          
          // Si c'est une ressource de type "text" ou "file", générer automatiquement une illustration
          if ((payload.type === 'text' || payload.type === 'file') && payload.subject && payload.level && result.id) {
            console.log('🎨 Déclenchement génération illustration automatique...');
            
            // Lancer la génération en arrière-plan avec l'ID de la ressource créée
            generateIllustrationForResource({
              resourceId: result.id,
              titre: payload.titre,
              subject: payload.subject,
              level: payload.level,
              chapter_title: payload.chapter_title,
              content: payload.content || payload.description || '',
              type: payload.type
            }).catch(err => {
              console.error('Erreur génération illustration en arrière-plan:', err);
              // Ne pas faire échouer la création si l'illustration échoue
            });
          }
        } else {
          const errorMsg = result?.error || 'Erreur inconnue';
          toast.error(`❌ Échec de création: ${errorMsg}`);
          throw new Error(errorMsg);
        }
      } catch (insertError: unknown) {
        console.error('❌ Erreur lors de la création:', insertError);
        const errorMessage = insertError instanceof Error ? insertError.message : 'Erreur inconnue';
        toast.error(`❌ Impossible de créer le cours: ${errorMessage}`);
        throw insertError;
      }

      setNewCourse({ titre: '', description: '', subject: '', level: '', chapter_title: '', content: '', type: 'text', category: '' });
      setUploadedFile(null);
      fetchCourses();
      // Refresh chapters list so admins can immediately select recently created chapter
      fetchExistingChapters();
      // Refresh dashboard stats to show updated course count
      refreshDashboardStats();
    } catch (err: unknown) {
      console.error('Erreur création cours', err);
      let msg = 'Impossible de créer le cours';
      if (typeof err === 'string') {
        msg = err;
      } else if (typeof err === 'object' && err !== null) {
        const r = err as Record<string, unknown>;
        if (typeof r.message === 'string') msg = r.message;
        else if (typeof r.error_description === 'string') msg = r.error_description;
      } else {
        msg = String(err);
      }
      toast.error(msg);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteCourse = async (id?: number | string) => {
    if (id === undefined || id === null) return;
    try {
      // ensure numeric id is passed correctly
      const queryId = typeof id === 'number' ? id : parseInt(String(id), 10);
      const { error } = await supabase.from('ressources').delete().eq('id', queryId);
      if (error) throw error;
      toast.success('Cours supprimé');
      fetchCourses();
      // Refresh dashboard stats to show updated course count
      refreshDashboardStats();
    } catch (err) {
      console.error('Erreur suppression', err);
      toast.error('Impossible de supprimer le cours');
    }
  };

  // Admin data states
  const [stats, setStats] = useState(initialStats);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [pendingValidations, setPendingValidations] = useState<ValidationItem[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [feedbackList, setFeedbackList] = useState<Array<{ id?: number; message?: string; created_at?: string }>>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  // Function to refresh feedback list
  const refreshFeedbackList = useCallback(async () => {
    try {
      setLoadingFeedback(true);
      console.log('🔄 Fetching feedback from database...');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any).from('feedback').select('*').order('created_at', { ascending: false }).limit(20);
      
      if (error) {
        console.error('❌ Error fetching feedback:', error);
        throw error;
      }
      
      console.log('✅ Feedback data received:', data);
      console.log('📊 Number of feedbacks:', data?.length || 0);
      
      const feedbacks = (data as unknown as Array<{ id?: number; message?: string; created_at?: string }>) || [];
      setFeedbackList(feedbacks);
      
      console.log('📝 Feedback list updated in state:', feedbacks.length, 'items');
    } catch (e) {
      console.error('❌ Unable to refresh feedback:', e);
    } finally {
      setLoadingFeedback(false);
    }
  }, []);

  // Function to refresh dashboard stats dynamically
  const refreshDashboardStats = useCallback(async () => {
    try {
      // Count real courses from ressources table
      const { count: coursesCount } = await supabase.from('ressources').select('*', { count: 'exact', head: true });
      
      // Update stats with real course count
      setStats(prevStats => ({
        ...prevStats,
        totalCourses: coursesCount || 0
      }));
    } catch (err) {
      console.warn('Unable to refresh dashboard stats', err);
    }
  }, []);

  // Charger les données admin depuis Supabase
  useEffect(() => {
    if (!isAuthorizedAdmin()) return;

    let mounted = true;
    const load = async () => {
      setLoadingStats(true);
      try {
        const s = await fetchAdminStats();
        const activities = await fetchRecentActivities(8);
        const pendingList = await fetchPendingValidations(10);

        // Get real course count from ressources table
        const { count: coursesCount } = await supabase.from('ressources').select('*', { count: 'exact', head: true });
        
        // Load feedback using the dedicated function
        await refreshFeedbackList();

        if (!mounted) return;

        // Update stats with real course count
        setStats({...s, totalCourses: coursesCount || 0});
        setRecentActivities(activities);
        setPendingValidations(pendingList);
      } catch (err) {
        console.error('Erreur chargement admin stats:', err);
        toast.error('Impossible de charger les statistiques administrateur');
      } finally {
        if (mounted) setLoadingStats(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [isAuthorizedAdmin, refreshDashboardStats, refreshFeedbackList]);

  // Auto-refresh feedback every 30 seconds when on home section
  useEffect(() => {
    if (!isAuthorizedAdmin() || activeSection !== 'home') return;

    const interval = setInterval(() => {
      refreshFeedbackList();
      // Rafraîchir aussi les statistiques générales
      const refreshStats = async () => {
        try {
          const s = await fetchAdminStats();
          const { count: coursesCount } = await supabase.from('ressources').select('*', { count: 'exact', head: true });
          setStats({...s, totalCourses: coursesCount || 0});
        } catch (err) {
          console.warn('Erreur rafraîchissement stats:', err);
        }
      };
      refreshStats();
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [isAuthorizedAdmin, activeSection, refreshFeedbackList]);

  // Si l'utilisateur n'est pas autorisé, ne rien afficher pendant la redirection
  if (!isAuthorizedAdmin()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Accès Restreint</h2>
          <p className="text-gray-600">Seuls les administrateurs autorisés peuvent accéder à cette section.</p>
        </div>
      </div>
    );
  }

  const handleNotificationClick = () => {
    setNotifications(0);
    toast.success("Notifications consultées");
  };

  const handleProfileSave = (updatedProfile: typeof userProfile) => {
    setUserProfile(updatedProfile);
    toast.success("Profil mis à jour avec succès!");
  };

  const handleLogout = async () => {
    try {
      // Gérer la déconnexion de l'admin factice
      const adminSession = localStorage.getItem('admin-session');
      if (adminSession) {
        localStorage.removeItem('admin-session');
        navigate("/");
        // Le toast est géré dans AuthProvider
        return;
      }

      await supabase.auth.signOut();
      navigate("/");
      // Le toast est géré dans AuthProvider
    } catch (error) {
      toast.error("Impossible de se déconnecter");
    }
  };


  // Composant formulaire de cours optimisé
  const CourseForm = () => (
    <div className="space-y-6">
      {/* Section informations de base */}
      <div className="space-y-4">
        <div className="grid gap-4">
          <div className="space-y-2">
            <label htmlFor="course-title" className="text-sm font-medium text-gray-700">
              Titre du cours *
            </label>
            <Input
              id="course-title"
              placeholder="Entrez le titre du cours"
              value={newCourse.titre}
              onChange={(e) => handleInputChange('titre', e.target.value)}
              className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="course-description" className="text-sm font-medium text-gray-700">
              Description
            </label>
            <Textarea
              id="course-description"
              placeholder="Décrivez brièvement le contenu du cours"
              value={newCourse.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Sélecteurs en grille */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Matière *</label>
            <Select 
              value={newCourse.subject} 
              onValueChange={(value) => handleInputChange('subject', value)}
            >
              <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-blue-500">
                <SelectValue placeholder="Choisir une matière" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mathematiques">📐 Mathématiques</SelectItem>
                <SelectItem value="physique-chimie">🧪 Physique-Chimie</SelectItem>
                <SelectItem value="svt">🌱 SVT</SelectItem>
                <SelectItem value="francais">📚 Français</SelectItem>
                <SelectItem value="anglais">🇬🇧 Anglais</SelectItem>
                <SelectItem value="histoire">🏛️ Histoire</SelectItem>
                <SelectItem value="geographie">🌍 Géographie</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Catégorie</label>
            <Select 
              value={newCourse.category === '' ? 'none' : newCourse.category || 'none'} 
              onValueChange={(value) => handleInputChange('category', value)}
              disabled={!newCourse.subject}
            >
              <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-blue-500">
                <SelectValue placeholder={newCourse.subject ? "Choisir une catégorie (optionnel)" : "Sélectionnez d'abord une matière"} />
              </SelectTrigger>
              <SelectContent>
                {newCourse.subject === 'svt' && (
                  <>
                    <SelectItem value="none">Aucune catégorie</SelectItem>
                    <SelectItem value="sciences-vie">🧬 Sciences de la vie</SelectItem>
                    <SelectItem value="sciences-terre">🌍 Sciences de la terre</SelectItem>
                  </>
                )}
                {newCourse.subject === 'physique-chimie' && (
                  <>
                    <SelectItem value="none">Aucune catégorie</SelectItem>
                    <SelectItem value="physique">⚛️ Physique</SelectItem>
                    <SelectItem value="chimie">🧪 Chimie</SelectItem>
                  </>
                )}
                {newCourse.subject === 'mathematiques' && (
                  <>
                    <SelectItem value="none">Aucune catégorie</SelectItem>
                    <SelectItem value="numerique">🔢 Numérique</SelectItem>
                    <SelectItem value="geometrie">📐 Géométrie</SelectItem>
                  </>
                )}
                {!newCourse.subject && (
                  <SelectItem value="placeholder" disabled>Sélectionnez d'abord une matière</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Niveau scolaire</label>
            <Select 
              value={newCourse.level} 
              onValueChange={(value) => handleInputChange('level', value)}
            >
              <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-blue-500">
                <SelectValue placeholder="Choisir un niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6eme">6ème</SelectItem>
                <SelectItem value="5eme">5ème</SelectItem>
                <SelectItem value="4eme">4ème</SelectItem>
                <SelectItem value="3eme">3ème</SelectItem>
                <SelectItem value="seconde-s">Seconde S</SelectItem>
                <SelectItem value="seconde-l">Seconde L</SelectItem>
                <SelectItem value="premiere-s2">Première S2</SelectItem>
                <SelectItem value="premiere-l2">Première L2</SelectItem>
                <SelectItem value="premiere-l-prime">Première L'</SelectItem>
                <SelectItem value="terminale-s2">Terminale S2</SelectItem>
                <SelectItem value="terminale-l2">Terminale L2</SelectItem>
                <SelectItem value="terminale-l-prime">Terminale L'</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Titre du chapitre</label>
            <div className="space-y-2">
              <Select
                value={selectedExistingChapter || newCourse.chapter_title}
                onValueChange={(value) => {
                  const v = (value || '').toString().trim();
                  setSelectedExistingChapter(v);
                  handleInputChange('chapter_title', v);
                }}
              >
                <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-blue-500">
                  <SelectValue placeholder="Choisir un chapitre existant ou saisir un nouveau" />
                </SelectTrigger>
                <SelectContent>
                  {existingChapters.filter(ch => !!ch && ch.trim() !== '').length === 0 ? (
                    <SelectItem value="__none__">(Aucun chapitre trouvé)</SelectItem>
                  ) : (
                    existingChapters
                      .filter(ch => !!ch && ch.trim() !== '')
                      .map((ch) => (
                        <SelectItem key={ch} value={ch}>{ch}</SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>

              <Input
                placeholder="Ou saisir un nouveau titre de chapitre"
                value={newCourse.chapter_title}
                onChange={(e) => {
                  setSelectedExistingChapter('');
                  handleInputChange('chapter_title', e.target.value);
                }}
                className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Type de contenu */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Type de contenu</label>
          <Select 
            value={newCourse.type} 
            onValueChange={(value) => handleInputChange('type', value)}
          >
            <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-blue-500">
              <SelectValue placeholder="Choisir le type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">📝 Cours texte</SelectItem>
              <SelectItem value="video">🎥 Vidéo</SelectItem>
              <SelectItem value="illustration">🎨 Illustration</SelectItem>
              <SelectItem value="exercise">✏️ Exercice</SelectItem>
              <SelectItem value="interpretation">🗂️ Interprétation (image/PPT)</SelectItem>
              <SelectItem value="quiz">❓ Quiz</SelectItem>
              <SelectItem value="file">📎 Fichier (PDF, DOC, etc.)</SelectItem>
            </SelectContent>
          </Select>
          {newCourse.type === 'text' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
              <div className="flex items-start gap-2">
                <Image className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="text-blue-800 font-medium">🎨 Génération automatique d'illustration</p>
                  <p className="text-blue-700 mt-1">
                    Une illustration sera automatiquement générée via Napkin.ai à partir du contenu de ce cours texte.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
          {/* Video mode: either upload a video file or provide a manual URL/embed */}
          {newCourse.type === 'video' && (
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
              <h4 className="font-medium text-amber-800">Source de la vidéo</h4>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="videoMode"
                    checked={videoMode === 'manual'}
                    onChange={() => setVideoMode('manual')}
                    aria-label="Mode vidéo : saisir une URL"
                    title="Mode vidéo : saisir une URL"
                  />
                  <span className="text-sm">Saisir une URL / embed</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="videoMode"
                    checked={videoMode === 'upload'}
                    onChange={() => setVideoMode('upload')}
                    aria-label="Mode vidéo : uploader un fichier"
                    title="Mode vidéo : uploader un fichier"
                  />
                  <span className="text-sm">Uploader un fichier vidéo</span>
                </label>
              </div>

              {videoMode === 'manual' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">URL vidéo (YouTube / URL directe)</label>
                  <Input
                    placeholder="https://..."
                    value={(newCourse.file_url as string) || ''}
                    onChange={(e) => handleInputChange('file_url', e.target.value)}
                  />
                  <p className="text-xs text-gray-500">Laissez vide si vous préférez saisir un contenu HTML dans la zone de texte ci-dessous.</p>
                </div>
              )}

              {videoMode === 'upload' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Fichier vidéo</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFileChange}
                    aria-label="Sélectionner un fichier vidéo à uploader"
                    title="Sélectionner un fichier vidéo à uploader"
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200"
                  />
                  {uploadedFile && (
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-amber-300">
                      <div className="flex items-center gap-3">
                        <File className="h-5 w-5 text-amber-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">{uploadedFile.name}</p>
                          <p className="text-xs text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={clearFile} className="text-red-600 hover:text-red-700 hover:bg-red-100">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
      </div>

      {/* Section upload de fichier */}
      {newCourse.type === 'file' && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-3">
          <h4 className="font-medium text-blue-800 flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload de fichier
          </h4>
          <div className="space-y-3">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,image/*,video/*,audio/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 transition-all duration-200"
              aria-label="Sélectionner un fichier à uploader"
              title="Sélectionner un fichier à uploader"
            />
            {uploadedFile && (
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-300">
                <div className="flex items-center gap-3">
                  <File className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFile}
                  className="text-red-600 hover:text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section upload Interprétation (images/PPT) */}
      {newCourse.type === 'interpretation' && (
        <div className="p-4 bg-teal-50 rounded-lg border border-teal-200 space-y-3">
          <h4 className="font-medium text-teal-800 flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload d'interprétation (image/PPT)
          </h4>
          <div className="space-y-3">
            <input
              type="file"
              accept=".ppt,.pptx,.odp,image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploadedFile(file);
                try {
                  const path = `interp_${Date.now()}_${file.name}`;
                  const { error: upErr } = await supabase.storage.from('interpretations').upload(path, file);
                  if (upErr) {
                    toast.error(`Erreur upload: ${upErr.message}`);
                    return;
                  }
                  const { data: { publicUrl } } = supabase.storage.from('interpretations').getPublicUrl(path);
                  handleInputChange('file_url', publicUrl);
                  handleInputChange('file_name', file.name as unknown as string);
                  handleInputChange('file_size', file.size as unknown as string);
                  toast.success('Fichier interprétation uploadé');
                } catch (err) {
                  console.error(err);
                  toast.error('Impossible d\'uploader le fichier');
                }
              }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-100 file:text-teal-700 hover:file:bg-teal-200 transition-all duration-200"
              aria-label="Sélectionner un fichier d'interprétation"
              title="Sélectionner un fichier d'interprétation"
            />
            {uploadedFile && (
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-teal-300">
                <div className="flex items-center gap-3">
                  <File className="h-5 w-5 text-teal-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFile}
                  className="text-red-600 hover:text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          <p className="text-xs text-teal-800">Formats acceptés: .ppt, .pptx, .odp, images (png/jpg/jpeg/svg). Poids conseillé &lt; 20 Mo.</p>
        </div>
      )}

      {/* Section contenu textuel */}
      {newCourse.type !== 'file' && (
        <div className="space-y-2">
          <label htmlFor="course-content" className="text-sm font-medium text-gray-700">
            Contenu du cours
          </label>
          <Textarea
            id="course-content"
            placeholder="Rédigez le contenu du cours (HTML autorisé pour la mise en forme)"
            value={newCourse.content}
            onChange={(e) => handleInputChange('content', e.target.value)}
            rows={8}
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500">
            Vous pouvez utiliser des balises HTML simples : &lt;b&gt;, &lt;i&gt;, &lt;u&gt;, &lt;br&gt;, etc.
          </p>
        </div>
      )}

      {/* Bouton de soumission */}
      <div className="pt-4 border-t border-gray-200">
        <Button 
          onClick={handleCreateCourse} 
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-3 transition-all duration-200 transform hover:scale-[1.02]" 
          disabled={uploadingFile || !isFormValid}
          size="lg"
        >
          {uploadingFile ? (
            <>
              <Upload className="h-5 w-5 mr-3 animate-spin" />
              {newCourse.type === 'file' ? 'Upload en cours...' : 'Création en cours...'}
            </>
          ) : (
            <>
              <Plus className="h-5 w-5 mr-3" />
              Créer le cours
            </>
          )}
        </Button>
        
        {/* Indicateur de génération d'illustration */}
        {isGenerating && (
          <div className="flex items-center justify-center mt-2 text-sm text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            🎨 Génération d'illustration en cours...
          </div>
        )}
        
        {!isFormValid && (
          <p className="text-xs text-amber-600 mt-2 text-center">
            ⚠️ Veuillez remplir le titre, sélectionner une matière et un niveau
          </p>
        )}
      </div>
    </div>
  );

  // Composant liste des cours
  const CoursesList = () => (
    <div className="space-y-4">
      {loadingCourses ? (
        <div className="text-center py-4">Chargement des cours...</div>
      ) : courses.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">Aucun cours créé pour le moment</h3>
          <p className="text-sm mb-4">
            Créez votre premier cours en remplissant le formulaire ci-dessus.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h4 className="font-medium text-blue-800 mb-2">📋 Note de configuration :</h4>
            <p className="text-sm text-blue-700">
              Pour que l'upload de fichiers fonctionne pleinement, assurez-vous que :
            </p>
            <ul className="text-sm text-blue-700 mt-2 ml-4 list-disc">
              <li>Les migrations de base de données sont appliquées</li>
              <li>Le bucket Supabase Storage "course-files" est créé</li>
              <li>Les politiques d'accès sont configurées</li>
            </ul>
          </div>
        </div>
      ) : (
        courses.map((course) => (
          <div key={course.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {course.type === 'text' && <FileText className="h-4 w-4 text-green-500" />}
                  {course.type === 'file' && <File className="h-4 w-4 text-blue-500" />}
                  {course.type === 'interpretation' && <File className="h-4 w-4 text-teal-600" />}
                  {course.type === 'video' && <Video className="h-4 w-4 text-red-500" />}
                  {course.type === 'illustration' && <Image className="h-4 w-4 text-purple-500" />}
                  {course.type === 'exercise' && <CheckSquare className="h-4 w-4 text-orange-500" />}
                  {course.type === 'quiz' && <Brain className="h-4 w-4 text-indigo-500" />}
                  <h4 className="font-medium">{course.titre}</h4>
                  {course.type === 'illustration' && (
                    <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">
                      🎨 Auto-générée
                    </Badge>
                  )}
                </div>
                
                {course.description && (
                  <p className="text-sm text-gray-600 mb-2">{course.description}</p>
                )}
                
                <div className="flex gap-2 mb-2">
                  {course.subject && <Badge variant="secondary">{course.subject}</Badge>}
                  {course.category && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{course.category}</Badge>}
                  {course.level && <Badge variant="outline">{course.level}</Badge>}
                  <Badge variant="outline">{course.type}</Badge>
                </div>

                {/* Informations sur le fichier ou illustration */}
                {(course.type === 'file' || course.type === 'interpretation') && course.file_name && (
                  <div className="bg-gray-50 p-3 rounded-md mt-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <File className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">{course.file_name}</p>
                          {course.file_size && (
                            <p className="text-xs text-gray-500">
                              {(course.file_size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                            {course.file_url && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedCourse(course)}
                              title="Voir le fichier"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = course.file_url!;
                                link.download = course.file_name || 'fichier';
                                link.click();
                              }}
                              title="Télécharger le fichier"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Affichage de l'illustration générée */}
                {course.type === 'illustration' && course.file_url && (
                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-3 rounded-md mt-2 border border-purple-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Image className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-700">Illustration générée par IA</span>
                    </div>
                    <img 
                      src={course.file_url} 
                      alt={`Illustration: ${course.titre}`}
                      className="w-full max-w-xs h-auto rounded border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => course.file_url && window.open(course.file_url, '_blank')}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Aperçu du contenu textuel */}
                {course.type !== 'file' && course.content && (
                  <div className="bg-gray-50 p-2 rounded text-xs text-gray-600 mt-2">
                    {course.content.length > 100 
                      ? `${course.content.substring(0, 100)}...` 
                      : course.content
                    }
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 ml-4">
                {/* Bouton pour générer une illustration manuellement */}
                {(course.type === 'text' || course.type === 'file') && course.id && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => generateIllustrationForResource({
                      resourceId: course.id!,
                      titre: course.titre,
                      subject: course.subject || '',
                      level: course.level || '',
                      chapter_title: course.chapter_title,
                      content: course.content || course.description || '',
                      type: course.type
                    })}
                    className="text-purple-600 hover:text-purple-700"
                    title="Générer une illustration"
                  >
                    🎨
                  </Button>
                )}
                <Button variant="outline" size="sm" title="Modifier">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDeleteCourse(course.id)}
                  className="text-red-600 hover:text-red-700"
                  title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  // Helpers: extract Vimeo or YouTube IDs from a given URL
  const extractVimeoId = (url?: string) => {
    if (!url) return null;
    try {
      // Vimeo patterns: https://vimeo.com/123456789 or player.vimeo.com/video/123456789
      const m = url.match(/(?:vimeo\.com\/(?:video\/)?)([0-9]+)/i);
      return m ? m[1] : null;
    } catch (e) { return null; }
  };

  const extractYouTubeId = (url?: string) => {
    if (!url) return null;
    try {
      // YouTube patterns: youtu.be/ID or youtube.com/watch?v=ID or /embed/ID
      const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,11})/i);
      return m ? m[1] : null;
    } catch (e) { return null; }
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: Home },
    { id: "users", label: "Gestion Utilisateurs", icon: Users },
    { id: "content", label: "Gestion Cours", icon: BookOpen },
    { id: "companies", label: "Entreprises", icon: Building2 },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "security", label: "Sécurité", icon: Shield },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Header fixe en haut à droite */}
      <header className="fixed top-0 right-0 z-50 h-16 flex items-center justify-between px-6 bg-white border-b border-gray-200 shadow-sm" style={{ left: '256px' }}>
        {/* Espace invisible pour équilibrer */}
        <div className="flex-1"></div>
        
        {/* Titre Administrateur centré */}
        <h2 className="text-3xl font-bold text-gray-800 text-center">Administrateur</h2>
        
        {/* Notifications à droite */}
        <div className="flex-1 flex items-center justify-end space-x-4">
          {/* Notification Bell */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNotificationClick}
            className="relative"
          >
            <Bell className="h-5 w-5" />
            {notifications > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center text-xs rounded-full"
              >
                {notifications}
              </Badge>
            )}
          </Button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-50 h-full w-64 bg-white border-r border-gray-200 shadow-sm">
        {/* Header de la sidebar */}
        <div className="flex items-center justify-center h-16 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab Logo" className="h-8 w-8" />
            <h1 className="text-xl font-bold text-gray-800">JàngLab</h1>
          </div>
        </div>

        {/* Profil utilisateur */}
      <div className="p-4 border-b border-gray-200">
          <button 
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center space-x-3 w-full hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors"
          >
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 text-left">
        <p className="text-sm font-medium text-gray-900">{userProfile.firstName} {userProfile.lastName}</p>
        <p className="text-xs text-gray-600">{userProfile.role}</p>
            </div>
          </button>
        </div>

        {/* Navigation menu */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveSection(item.id)}
                  className={`flex items-center space-x-3 w-full px-3 py-2 rounded-lg transition-colors ${
                    activeSection === item.id
                      ? "bg-red-100 text-red-700 border border-red-200"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer de la sidebar */}
        <div className="p-4 border-t border-gray-200">
          <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
            <LogOut className="h-4 w-4 mr-2" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="flex-1 ml-64 mt-16">
        <div className="p-8">
          {activeSection === 'home' && (
            <>
              <div className="mb-8">
                <p className="text-gray-600 mt-2">Vue d'ensemble de la plateforme JàngLab</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="destructive" className="text-xs">
                    Accès Super Admin - {userProfile.email}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    📊 Données mises à jour automatiquement
                  </Badge>
                </div>
              </div>

              {/* Statistiques générales */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Utilisateurs</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">Chargement...</span>
                          ) : (
                            <span className="text-blue-600">{stats.totalUsers}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Utilisateurs authentifiés
                        </p>
                        {/* Bouton de debug temporaire */}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs mt-1 p-1 h-6"
                          onClick={async () => {
                            const { debugUserData } = await import('@/utils/adminStats');
                            debugUserData();
                          }}
                        >
                          🔍 Debug
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs mt-1 p-1 h-6 ml-1"
                          onClick={async () => {
                            const { identifyResourceTables } = await import('@/utils/adminStats');
                            identifyResourceTables();
                          }}
                        >
                          📚 Tables
                        </Button>
                      </div>
                      <Users className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Étudiants</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">...</span>
                          ) : (
                            <span className="text-orange-600">{stats.totalStudents}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Apprenants inscrits
                        </p>
                      </div>
                      <User className="h-8 w-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Enseignants</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">...</span>
                          ) : (
                            <span className="text-green-600">{stats.totalTeachers}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Professeurs actifs
                        </p>
                      </div>
                      <BookOpen className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Entreprises</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">...</span>
                          ) : (
                            <span className="text-purple-600">{stats.totalCompanies}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Organisations partenaires
                        </p>
                      </div>
                      <Building2 className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Cours Total</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">...</span>
                          ) : (
                            <span className="text-yellow-600">{stats.totalCourses}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Ressources pédagogiques
                        </p>
                      </div>
                      <FileText className="h-8 w-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">En attente validation</p>
                        <p className="text-2xl font-bold">
                          {loadingStats ? (
                            <span className="text-gray-400 animate-pulse">...</span>
                          ) : (
                            <span className="text-red-600">{stats.pendingValidations}</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Contenus en révision
                        </p>
                      </div>
                      <AlertTriangle className="h-8 w-8 text-red-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      💬 Retours utilisateurs
                      {feedbackList.length > 0 && (
                        <Badge variant="secondary">{feedbackList.length}</Badge>
                      )}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          console.log('🔍 Manual refresh triggered');
                          refreshFeedbackList();
                        }}
                        disabled={loadingFeedback}
                      >
                        🔄 Actualiser
                      </Button>
                      <Button
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          console.log('📊 Current feedback state:', { 
                            feedbackList, 
                            length: feedbackList.length,
                            loadingFeedback 
                          });
                        }}
                      >
                        🐛 Debug
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loadingFeedback ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                        <span className="ml-2 text-sm">Chargement...</span>
                      </div>
                    ) : feedbackList.length === 0 ? (
                      <div className="text-center py-4">
                        <div className="text-gray-400 mb-2">📝</div>
                        <div className="text-sm text-gray-500">Aucun retour pour le moment</div>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {feedbackList.map((f) => (
                          <div key={String(f.id)} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="text-sm text-gray-800 font-medium mb-1">
                              "{f.message}"
                            </div>
                            <div className="text-xs text-blue-600">
                              📅 {f.created_at ? new Intl.DateTimeFormat('fr-FR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              }).format(new Date(f.created_at)) : 'Date inconnue'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">En attente validation</p>
                        <p className="text-2xl font-bold text-orange-600">{loadingStats ? '...' : stats.pendingValidations}</p>
                      </div>
                      <AlertTriangle className="h-8 w-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Utilisateurs Actifs</p>
                        <p className="text-2xl font-bold text-green-600">{loadingStats ? '...' : stats.activeUsers}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Activités Récentes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            activity.type === 'validation' ? 'bg-orange-500' :
                            activity.type === 'signup' ? 'bg-green-500' :
                            activity.type === 'issue' ? 'bg-red-500' : 'bg-blue-500'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{activity.message}</p>
                            <p className="text-xs text-gray-600">{activity.user} • {activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Validations en Attente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {pendingValidations.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                          <div>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm text-gray-600">{item.teacher_id || 'Inconnu'} • {item.created_at ? new Date(item.created_at).toLocaleString() : ''}</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm" className="text-green-600 border-green-600">
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600 border-red-600">
                              <AlertTriangle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeSection === 'users' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Gestion des Utilisateurs</h2>
                <p className="text-gray-600 mt-2">Administration des comptes utilisateurs</p>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-gray-500">
                    <Users className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Module de gestion des utilisateurs</p>
                    <p className="text-sm">Fonctionnalité en développement...</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeSection === 'content' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Gestion des Cours</h2>
                <p className="text-gray-600 mt-2">Ajout et modération des cours et exercices</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Ajouter un nouveau cours</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CourseForm />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cours existants</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CoursesList />
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeSection === 'companies' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Gestion des Entreprises</h2>
                <p className="text-gray-600 mt-2">Administration des partenaires entreprises</p>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-gray-500">
                    <Building2 className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Module de gestion des entreprises</p>
                    <p className="text-sm">Fonctionnalité en développement...</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeSection === 'analytics' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Analytics & Statistiques</h2>
                <p className="text-gray-600 mt-2">Analyse des données de la plateforme</p>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-gray-500">
                    <BarChart3 className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Module d'analytics</p>
                    <p className="text-sm">Fonctionnalité en développement...</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeSection === 'security' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Sécurité & Modération</h2>
                <p className="text-gray-600 mt-2">Gestion de la sécurité et modération</p>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-gray-500">
                    <Shield className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Module de sécurité</p>
                    <p className="text-sm">Fonctionnalité en développement...</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeSection === 'settings' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Paramètres Système</h2>
                <p className="text-gray-600 mt-2">Configuration de la plateforme</p>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-gray-500">
                    <Settings className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Module de paramètres</p>
                    <p className="text-sm">Fonctionnalité en développement...</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>

      {/* Modal de profil */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onSave={handleProfileSave}
      />
          {/* Preview modal for selected course */}
          {selectedCourse && (
            <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50">
              <div className="bg-white w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] overflow-auto rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-medium">Aperçu: {selectedCourse.titre}</h3>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedCourse(null); setPreviewError(null); }}>Fermer</Button>
                  </div>
                </div>
                <div>
                  {selectedCourse.file_url ? (
                    // If it's a video type, try to embed Vimeo/YouTube iframe first. If not matched, fall back to native <video> for direct mp4 links.
                    selectedCourse.type === 'video' ? (
                      (() => {
                        const vimeoId = extractVimeoId(selectedCourse.file_url || undefined);
                        const ytId = extractYouTubeId(selectedCourse.file_url || undefined);
                        if (vimeoId) {
                          const src = `https://player.vimeo.com/video/${vimeoId}`;
                          return (
                            <iframe
                              src={src}
                              title={selectedCourse.titre}
                              className="w-full h-[70vh] border"
                              allow="autoplay; fullscreen; picture-in-picture"
                              allowFullScreen
                            />
                          );
                        }
                        if (ytId) {
                          const src = `https://www.youtube.com/embed/${ytId}`;
                          return (
                            <iframe
                              src={src}
                              title={selectedCourse.titre}
                              className="w-full h-[70vh] border"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          );
                        }

                        // Fallback: direct video URL
                        return (
                          <div>
                            <video
                              controls
                              playsInline
                              className="w-full h-[70vh] bg-black"
                              src={selectedCourse.file_url}
                              crossOrigin="anonymous"
                              onError={() => {
                                const msg = 'Erreur lecture vidéo — vérifiez CORS, URL signée, et que le stockage autorise les requêtes Range (byte serving).';
                                console.error(msg, selectedCourse.file_url);
                                setPreviewError(msg);
                              }}
                            >
                              Votre navigateur ne supporte pas la balise vidéo. <a href={selectedCourse.file_url}>Ouvrir la ressource</a>
                            </video>
                            {previewError && (
                              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                                <strong>Lecture échouée :</strong>
                                <p>{previewError}</p>
                                <ul className="mt-2 list-disc ml-5 text-xs text-gray-700">
                                  <li>Si le bucket est privé, générez une URL signée côté serveur.</li>
                                  <li>Vérifiez que le serveur renvoie <code>Accept-Ranges</code> et supporte les Range requests.</li>
                                  <li>Assurez-vous que l'entête CORS permet votre origine (Access-Control-Allow-Origin).</li>
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      })()
                    ) : selectedCourse.type === 'file' ? (
                      <iframe src={selectedCourse.file_url} title={selectedCourse.titre} className="w-full h-[70vh] border" />
                    ) : (
                      <div className="prose max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: selectedCourse.content || '<p>Pas de contenu</p>' }} />
                      </div>
                    )
                  ) : (
                    <div className="prose max-w-none">
                      <div dangerouslySetInnerHTML={{ __html: selectedCourse.content || '<p>Pas de contenu</p>' }} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
    </div>
  );
};

export default AdminDashboard;
