import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/useAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import ProfileModal from '../components/profile/ProfileModal';
import { ProfileManager } from '@/utils/profileManager';
import {
  Home,
  BookOpen,
  Users,
  Award,
  MessageSquare,
  LogOut,
  Bell,
  Plus,
  Star,
  CheckCircle,
  TrendingUp,
  Edit,
  Headphones
} from 'lucide-react';

// Interface pour un cours
interface Cours {
  id: string;
  title: string;
  subject_id?: string;
  class_level?: string;
  position?: number;
  students?: number;
  status?: string;
  badge?: string;
  quizSuccess?: number;
  revenue?: number;
  serie?: string;
  teacher_id?: string;
}

// Interface pour le profil Supabase - Nouvelle version avec profils séparés
type UserProfileData = {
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

// Interface pour les apprenants et les badges (données statiques pour l'exemple)
interface Apprenant {
  id: string;
  name: string;
  course?: string;
  difficulty?: string;
  progress?: number;
  lastActivity?: string;
}
interface BadgeDef {
  id: string;
  label: string;
  description?: string;
  earned?: boolean;
  name?: string;
}

const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // États
  const [cours, setCours] = useState<Cours[]>([]);
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [activeSection, setActiveSection] = useState("home");
  const [notifications, setNotifications] = useState(3);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // États pour les modales
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCreateCoursOpen, setIsCreateCoursOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // États pour le formulaire de création
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseClassLevel, setNewCourseClassLevel] = useState("");
  const [newCourseSubjectId, setNewCourseSubjectId] = useState("");
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // État pour le formulaire de modification
  const [editCourse, setEditCourse] = useState<Cours | null>(null);
  // État de chargement pour suppression
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);

  // Données statiques
  const apprenants: Apprenant[] = [];
  const badges: BadgeDef[] = [];
  const classLevels = ["6ème", "5ème", "4ème", "3ème", "Seconde", "Première", "Terminale"];
  const seriesList = [
    { value: "S", label: "Série S (Scientifique)" },
    { value: "L", label: "Série L (Littéraire)" },
    { value: "ES", label: "Série ES (Économique et Sociale)" },
  ];

  const [userProfile, setUserProfile] = useState<UserProfileData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    role: "",
    bio: "",
    specialties: [] as string[],
    sector: "",
    region: ""
  });

  // Fonctions de chargement des données
  // Solution : extraire la requête dans une fonction séparée pour éviter le bug d'inférence de type
  async function getChaptersByTeacherId(teacherId: string) {
    // On ne type pas la chaîne d'appel ici
    // @ts-expect-error: Bug d'inférence TS avec supabase, safe ici
    return await supabase
      .from('chapters')
      .select('*')
      .eq('teacher_id', teacherId);
  }

  const fetchCours = useCallback(async () => {
    if (!user) return;
    let data: Cours[] | null = null;
    let error: unknown = null;
    try {
      const response = await getChaptersByTeacherId(user.id);
      if (response.error && response.error.message.includes('column chapters.teacher_id does not exist')) {
        // La colonne n'existe pas, on récupère tous les cours
        const resAll = await supabase.from('chapters').select('*');
        data = resAll.data as Cours[] | null;
        error = resAll.error;
      } else {
        // La colonne existe, on affiche les cours de l'utilisateur OU les cours sans teacher_id (anciens cours)
        data = (response.data as Cours[] | null)?.filter(c => !c.teacher_id || c.teacher_id === user.id);
        error = response.error;
      }
    } catch (e) {
      error = e;
    }
    if (error && typeof error === 'object' && error !== null && 'message' in error) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      toast.error("Erreur lors du chargement des cours : " + (error as any).message);
    } else {
      setCours(Array.isArray(data) ? data : []);
    }
  }, [user]);

  const fetchSubjects = async () => {
    const { data, error } = await supabase.from('subjects').select('id, name');
    if (error) {
      toast.error("Erreur lors du chargement des matières.");
    } else {
      setSubjects(data || []);
    }
  };

  const fetchProfile = useCallback(async () => {
    if (user) {
      try {
        // Déterminer le type d'utilisateur
        const userRole = user.user_metadata?.profile || user.user_metadata?.role || 'teacher';
        let profileType: 'student' | 'teacher' | 'company' = 'teacher';
        
        if (userRole === 'student') profileType = 'student';
        else if (userRole === 'company') profileType = 'company';
        
        const profile = await ProfileManager.getProfile(user.id, profileType);
        
        if (profile) {
          setUserProfile({
            firstName: profile.first_name || '',
            lastName: profile.last_name || '',
            email: user.email || '',
            phone: profile.phone_number || '',
            gender: profile.gender || '',
            role: userRole,
            bio: profile.bio || '',
            specialties: profile.specialties || [],
            sector: profileType === 'company' ? profile.company_sector || '' : '',
            region: profileType === 'company' ? profile.company_location || '' : ''
          });
        } else {
          // Fallback avec métadonnées
          setUserProfile({
            firstName: user.user_metadata?.first_name || '',
            lastName: user.user_metadata?.last_name || '',
            email: user.email || '',
            phone: user.user_metadata?.phone || '',
            gender: user.user_metadata?.gender || '',
            role: userRole,
            bio: '',
            specialties: [],
            sector: '',
            region: user.user_metadata?.region || ''
          });
        }
      } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
      }
    }
  }, [user]);

  useEffect(() => {
    fetchSubjects();
    fetchCours();
    fetchProfile();
  }, [user, fetchProfile, fetchCours]);

  // Handlers CRUD pour les cours
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle || !newCourseClassLevel || !newCourseSubjectId) {
      toast.error("Veuillez remplir tous les champs du cours.");
      return;
    }
    setIsCreatingCourse(true);
    if (!user) return;
    const { error } = await supabase.from('chapters').insert({
      title: newCourseTitle,
      class_level: newCourseClassLevel,
      subject_id: newCourseSubjectId,
      teacher_id: user.id
    });
    setIsCreatingCourse(false);
    if (error) {
      toast.error("Erreur lors de la création du cours : " + error.message);
    } else {
      toast.success("Cours créé avec succès !");
      setIsCreateCoursOpen(false);
      setNewCourseTitle("");
      setNewCourseClassLevel("");
      setNewCourseSubjectId("");
      fetchCours();
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce cours ?")) return;
    
    console.log('Tentative de suppression du cours:', courseId);
    setDeletingCourseId(courseId);
    
    try {
      const { data, error } = await supabase
        .from('chapters')
        .delete()
        .eq('id', courseId)
        .select();
      
      console.log('Résultat suppression:', { data, error });
      setDeletingCourseId(null);
      
      if (error) {
        console.error('Erreur suppression:', error);
        toast.error("Erreur lors de la suppression : " + error.message);
      } else {
        console.log('Suppression réussie, rechargement des cours...');
        toast.success("Cours supprimé avec succès");
        // Forcer le rechargement immédiat
        setCours(prevCours => prevCours.filter(c => c.id !== courseId));
        await fetchCours();
      }
    } catch (err) {
      console.error('Exception lors de la suppression:', err);
      setDeletingCourseId(null);
      toast.error("Erreur technique lors de la suppression");
    }
  };

  const openEditModal = (cours: Cours) => {
    setEditCourse(cours);
    setIsEditModalOpen(true);
  };

  const handleEditCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourse) return;
    
    const { id, title, class_level, subject_id, serie } = editCourse;
    console.log('Tentative de modification du cours:', { id, title, class_level, subject_id, serie });
    
    try {
      const { data, error } = await supabase
        .from('chapters')
        .update({
          title, 
          class_level, 
          subject_id, 
          serie: serie || null
        })
        .eq('id', id)
        .select();
      
      console.log('Résultat modification:', { data, error });
      
      if (error) {
        console.error('Erreur modification:', error);
        toast.error("Erreur lors de la modification : " + error.message);
      } else {
        console.log('Modification réussie, rechargement des cours...');
        toast.success("Cours modifié avec succès");
        setIsEditModalOpen(false);
        setEditCourse(null);
        await fetchCours();
      }
    } catch (err) {
      console.error('Exception lors de la modification:', err);
      toast.error("Erreur technique lors de la modification");
    }
  };

  // Handlers CRUD pour les cours
  const handleProfileSave = async (updatedProfile: UserProfileData) => {
    if (!user) return;

    try {
      // Déterminer le type d'utilisateur
      const userRole = updatedProfile.role || user.user_metadata?.profile || user.user_metadata?.role || 'teacher';
      let profileType: 'student' | 'teacher' | 'company' = 'teacher';
      
      if (userRole === 'student') profileType = 'student';
      else if (userRole === 'company') profileType = 'company';

      // Préparer les données pour la table spécialisée
      const profileData = {
        id: user.id,
        user_id: user.id,
        first_name: updatedProfile.firstName,
        last_name: updatedProfile.lastName,
        phone_number: updatedProfile.phone,
        gender: updatedProfile.gender,
        bio: updatedProfile.bio,
        specialties: updatedProfile.specialties
      };

      // Ajouter des champs spécifiques selon le type
      if (profileType === 'company') {
        Object.assign(profileData, {
          company_sector: updatedProfile.sector,
          company_location: updatedProfile.region
        });
      }

      // Vérifier s'il existe déjà un profil et utiliser update sinon create
      console.log('🔁 Vérification d\'existence du profil avant sauvegarde...', { userId: user.id, profileType });
      let existingProfile = null;
      try {
        existingProfile = await ProfileManager.getProfile(user.id, profileType);
      } catch (getErr) {
        console.warn('⚠️ Impossible de vérifier l\'existence du profil (cela peut être normal si non créé) :', getErr);
      }

      if (existingProfile) {
        console.log('✏️ Profil existant trouvé — mise à jour en cours');
        await ProfileManager.updateProfile(user.id, profileType, profileData);
      } else {
        console.log('🆕 Aucun profil existant — création en cours');
        if (profileType === 'student') {
          await ProfileManager.createStudentProfile(profileData);
        } else if (profileType === 'teacher') {
          await ProfileManager.createTeacherProfile(profileData);
        } else if (profileType === 'company') {
          await ProfileManager.createCompanyProfile(profileData);
        }
      }

      setUserProfile(updatedProfile);
      toast.success("Profil mis à jour avec succès!");
      
    } catch (error) {
      // Afficher un message d'erreur plus détaillé si possible
      console.error('Erreur lors de la sauvegarde du profil:', error);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const e: any = error;
      const message = e?.message || e?.error || 'Erreur inconnue lors de la sauvegarde du profil';
      const details = e?.details ? ` — ${e.details}` : '';
      toast.error(`Erreur lors de la sauvegarde du profil: ${message}${details}`);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: Home },
    { id: "cours", label: "Mes Cours", icon: BookOpen },
    { id: "apprenants", label: "Apprenants", icon: Users },
    { id: "valorisation", label: "Valorisation", icon: Award },
    { id: "interaction", label: "Interaction", icon: MessageSquare },
  ];

  // Fermer le popover si on clique en dehors
  useEffect(() => {
    if (!isNotifOpen) return;
    function handleClick(e: MouseEvent) {
      const notif = document.getElementById('notif-popover');
      if (notif && !notif.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isNotifOpen]);

  return (

  <div className="flex min-h-screen bg-gradient-to-br from-[#e6f7f8] via-white to-[#f0f9ff]">
    <aside className="w-64 bg-white/90 border-r border-[#e6f7f8] p-6 flex-shrink-0 shadow-xl rounded-r-3xl flex flex-col">
      <div>
        <div className="flex flex-col items-center mb-8">
          <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab Logo" className="h-14 w-14 mb-2 drop-shadow" style={{ background: 'white', borderRadius: '50%' }} />
          <span className="text-2xl font-extrabold text-[#24d0d9] tracking-tight">JàngLab</span>
        </div>
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={activeSection === item.id ? "default" : "ghost"}
              className={`w-full justify-start rounded-xl ${activeSection === item.id ? 'bg-[#24d0d9] text-white' : 'hover:bg-[#e6f7f8] text-[#24d0d9]'}`}
              onClick={() => setActiveSection(item.id)}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.label}
            </Button>
          ))}
        </nav>
      </div>
      <div className="mt-auto flex flex-col gap-3 items-start pt-6 border-t">
        <div className="flex items-center gap-3 w-full cursor-pointer hover:bg-[#e6f7f8] rounded-xl p-2 transition" onClick={() => setIsProfileModalOpen(true)}>
          <Avatar>
            <AvatarImage src={user?.user_metadata.avatar_url} />
            <AvatarFallback>{userProfile.firstName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-[#24d0d9]">{userProfile.firstName || 'Profil'}</span>
            <span className="text-xs text-gray-500">Voir le profil</span>
          </div>
        </div>
      </div>
    </aside>

  <main className="flex-1 p-8">
  <header className="flex justify-between items-center mb-8">
          <div>
            {/* <h1 className="text-4xl font-extrabold text-[#24d0d9] mb-1 tracking-tight">
              Bonjour, {userProfile.firstName || "Enseignant"}!
            </h1> */}
            <p className="text-xl text-gray-600 font-medium">
              Gerer vos cours et vos apprenants.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsNotifOpen((open) => !open)}
                aria-label="Voir les notifications"
              >
                <Bell className="h-5 w-5" />
              </Button>
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center h-5 w-5 rounded-full bg-red-500 text-white text-xs font-bold shadow border-2 border-white z-10">
                  {notifications}
                </span>
              )}
              {isNotifOpen && (
                <div id="notif-popover" className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-fade-in">
                  <div className="p-4 border-b font-semibold text-[#24d0d9] flex items-center gap-2">
                    <Bell className="h-4 w-4" /> Notifications
                  </div>
                  <ul className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                    {/* Exemple de notifications fictives */}
                    <li className="p-4 text-sm hover:bg-[#e6f7f8] cursor-pointer">Nouveau message d'un élève</li>
                    <li className="p-4 text-sm hover:bg-[#e6f7f8] cursor-pointer">Cours validé par l'administration</li>
                    <li className="p-4 text-sm hover:bg-[#e6f7f8] cursor-pointer">Mise à jour de la plateforme disponible</li>
                  </ul>
                  <div className="p-2 text-center">
                    <Button variant="ghost" size="sm" className="text-[#24d0d9]" onClick={() => { setNotifications(0); setIsNotifOpen(false); }}>Tout marquer comme lu</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

  <div className="bg-white/90 p-8 rounded-3xl shadow-xl">
          {activeSection === 'home' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Aperçu</h2>
                <p className="text-gray-600 mt-2">Vos activités et statistiques clés</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><BookOpen className="h-5 w-5 mr-2" />Cours Actifs</CardTitle></CardHeader>
                  <CardContent><p className="text-3xl font-bold">{cours.length}</p><p className="text-sm text-gray-500">Cours que vous enseignez</p></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><Users className="h-5 w-5 mr-2" />Total Apprenants</CardTitle></CardHeader>
                  <CardContent><p className="text-3xl font-bold">{apprenants.length}</p><p className="text-sm text-gray-500">Étudiants inscrits</p></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><Star className="h-5 w-5 mr-2" />Note Moyenne</CardTitle></CardHeader>
                  <CardContent><p className="text-3xl font-bold">4.8</p><p className="text-sm text-gray-500">Basé sur 250 avis</p></CardContent>
                </Card>
              </div>
            </>
          )}

          {activeSection === 'cours' && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Mes Cours</h2>
                <Button onClick={() => setIsCreateCoursOpen(true)}><Plus className="mr-2 h-4 w-4" /> Nouveau Cours</Button>
              </div>
              <div className="grid gap-6">
                {cours.map((coursItem) => (
                  <Card key={coursItem.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <h3 className="text-xl font-semibold">{coursItem.title}</h3>
                            <Badge variant={coursItem.status === 'Publiée' ? 'default' : 'secondary'}>{coursItem.badge || 'N/A'}</Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <Users className="h-4 w-4 inline mr-1" />{coursItem.students || 0} étudiants
                          </div>
                          <div className="mt-2 text-sm text-gray-500">
                            Niveau : {coursItem.class_level} | Matière : {subjects.find(s => s.id === coursItem.subject_id)?.name || coursItem.subject_id} | Série : {coursItem.serie || '-'}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" onClick={() => openEditModal(coursItem)}><Edit className="h-4 w-4" /> Modifier</Button>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            onClick={() => handleDeleteCourse(coursItem.id)}
                            disabled={deletingCourseId === coursItem.id}
                          >
                            {deletingCourseId === coursItem.id ? 'Suppression...' : 'Supprimer'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {activeSection === 'apprenants' && (
             <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Mes Apprenants</h2>
                <p className="text-gray-600 mt-2">Suivez les progrès de vos étudiants</p>
              </div>
              <div className="grid gap-6">
                {apprenants.map((apprenant) => (
                  <Card key={apprenant.id}><CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center"><span className="text-white font-medium">{apprenant.name.split(' ').map(n => n[0]).join('')}</span></div>
                            <div><h3 className="text-lg font-semibold">{apprenant.name}</h3><p className="text-sm text-gray-600">{apprenant.course}</p></div>
                            {apprenant.difficulty !== "Aucune" && (<Badge variant="destructive">{apprenant.difficulty}</Badge>)}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm"><span>Progression</span><span>{apprenant.progress}%</span></div>
                            <Progress value={apprenant.progress} className="h-2" />
                            <p className="text-xs text-gray-500">Dernière activité: {apprenant.lastActivity}</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm"><MessageSquare className="h-4 w-4 mr-2" />Contacter</Button>
                      </div>
                  </CardContent></Card>
                ))}
              </div>
            </>
          )}

          {activeSection === 'valorisation' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Valorisation & Reconnaissance</h2>
                <p className="text-gray-600 mt-2">Vos accomplissements et récompenses</p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><Award className="h-5 w-5 mr-2" />Badges & Récompenses</CardTitle></CardHeader>
                  <CardContent><ul className="space-y-3">
                      {badges.map((badge) => (
                        <li key={badge.id} className="flex items-center">
                          <div className={`p-2 rounded-full ${badge.earned ? 'bg-green-100' : 'bg-gray-100'}`}><Award className={`h-5 w-5 ${badge.earned ? 'text-green-600' : 'text-gray-400'}`} /></div>
                          <div className="ml-3"><p className="font-medium">{badge.name}</p><p className="text-sm text-gray-500">{badge.description}</p></div>
                        </li>
                      ))}
                  </ul></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><TrendingUp className="h-5 w-5 mr-2" />Performances</CardTitle></CardHeader>
                  <CardContent><p className="text-gray-600">Graphiques et statistiques à venir...</p></CardContent>
                </Card>
              </div>
            </>
          )}

          {activeSection === 'interaction' && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Interaction & Support</h2>
                <p className="text-gray-600 mt-2">Communiquez avec vos apprenants et le support</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><MessageSquare className="h-5 w-5 mr-2" />Messagerie</CardTitle></CardHeader>
                  <CardContent><p className="text-gray-600">Interface de messagerie à venir...</p></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="flex items-center"><Headphones className="h-5 w-5 mr-2" />Support Pédagogique</CardTitle></CardHeader>
                  <CardContent><p className="text-gray-600">Contactez notre équipe de support.</p><Button className="mt-4">Ouvrir un ticket</Button></CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Modales */}
  <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} userProfile={userProfile} onSave={handleProfileSave} onLogout={handleLogout} />

      {isCreateCoursOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Créer un nouveau cours</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Titre du cours</label>
                <input type="text" className="w-full border rounded px-3 py-2" value={newCourseTitle} onChange={e => setNewCourseTitle(e.target.value)} required placeholder="Titre du cours" title="Titre du cours" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Niveau</label>
                <select className="w-full border rounded px-3 py-2" value={newCourseClassLevel} onChange={e => setNewCourseClassLevel(e.target.value)} required title="Niveau">
                  <option value="">Sélectionner un niveau</option>
                  {classLevels.map(niv => (<option key={niv} value={niv}>{niv}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Matière</label>
                <select className="w-full border rounded px-3 py-2" value={newCourseSubjectId} onChange={e => setNewCourseSubjectId(e.target.value)} required title="Matière">
                  <option value="">Sélectionner une matière</option>
                  {subjects.map(sub => (<option key={sub.id} value={sub.id}>{sub.name}</option>))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" type="button" onClick={() => setIsCreateCoursOpen(false)} disabled={isCreatingCourse}>Annuler</Button>
                <Button type="submit" disabled={isCreatingCourse}>{isCreatingCourse ? "Création..." : "Créer"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditModalOpen && editCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Modifier le cours</h3>
            <form onSubmit={handleEditCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Titre du cours</label>
                <input type="text" className="w-full border rounded px-3 py-2" value={editCourse.title} onChange={e => setEditCourse(prev => prev ? { ...prev, title: e.target.value } : null)} required title="Titre du cours" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Niveau</label>
                <select className="w-full border rounded px-3 py-2" value={editCourse.class_level || ''} onChange={e => setEditCourse(prev => prev ? { ...prev, class_level: e.target.value } : null)} required title="Niveau">
                  <option value="">Sélectionner un niveau</option>
                  {classLevels.map(niv => (<option key={niv} value={niv}>{niv}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Matière</label>
                <select className="w-full border rounded px-3 py-2" value={editCourse.subject_id || ''} onChange={e => setEditCourse(prev => prev ? { ...prev, subject_id: e.target.value } : null)} required title="Matière">
                  <option value="">Sélectionner une matière</option>
                  {subjects.map(sub => (<option key={sub.id} value={sub.id}>{sub.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Série</label>
                <select className="w-full border rounded px-3 py-2" value={editCourse.serie || ''} onChange={e => setEditCourse(prev => prev ? { ...prev, serie: e.target.value } : null)} title="Série">
                  <option value="">Sélectionner une série</option>
                  {seriesList.map(serie => (<option key={serie.value} value={serie.value}>{serie.label}</option>))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" type="button" onClick={() => { setIsEditModalOpen(false); setEditCourse(null); }}>Annuler</Button>
                <Button type="submit">Enregistrer</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
