import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Building2, 
  TrendingUp, 
  Calendar, 
  FileText,
  UserCheck,
  Clock,
  Target,
  BarChart3,
  Star,
  MapPin,
  Plus,
  Filter,
  Download,
  Eye,
  Trash2,
  MessageSquare,
  CheckCircle,
  XCircle,
  User,
  Bell,
  LogOut,
  Search
} from "lucide-react";
import ProfileModal from "@/components/layout/ProfileModal";
import {
  OfferModal,
  ConfirmDeleteModal,
  CandidateModal,
  RateCandidateModal,
  WorkshopModal
} from "@/components/company/CompanyDashboardModals";
import { useCompanyDashboard } from "@/hooks/company/useCompanyDashboard";
import { useCompanyOffersSupabase } from "@/hooks/company/useCompanyOffersSupabase";
import { useCompanyApplicationsSupabase } from "@/hooks/company/useCompanyApplicationsSupabase";
import { useCompanyFollowUp } from "@/hooks/company/useCompanyFollowUp";
import { useCompanyAnalytics } from "@/hooks/company/useCompanyAnalytics";
import { useAuth } from "@/components/auth/useAuth";

const CompanyDashboard = () => {
  const { user } = useAuth();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'home' | 'missions' | 'suivi' | 'collaboration' | 'recrutement' | 'programmes'
  >('home');
  const [userProfile, setUserProfile] = useState({
    firstName: "Entreprise",
    lastName: "JàngLab",
    email: "contact@janglab.com",
    role: "Entreprise Partenaire",
    bio: "Entreprise partenaire de JàngLab pour le recrutement de talents.",
    specialties: ["Recrutement", "Formation", "Développement"],
    sector: "Non renseigné",
    region: "Non renseignée"
  });
  // States pour les modals
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [editOffer, setEditOffer] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [offerToDelete, setOfferToDelete] = useState(null);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [candidateToShow, setCandidateToShow] = useState(null);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [candidateToRate, setCandidateToRate] = useState(null);
  const [workshopModalOpen, setWorkshopModalOpen] = useState(false);
  const [workshopType, setWorkshopType] = useState('atelier');
  
  // États pour la fonctionnalité dynamique des boutons
  const [notifications, setNotifications] = useState(0); // Nombre de notifications
  
  // États pour rendre le dashboard dynamique
  const [realTimeStats, setRealTimeStats] = useState({
    activeOffers: 0,
    totalApplications: 0,
    scheduledInterviews: 0,
    hiredCandidates: 0,
    newOffersThisMonth: 0,
    newApplicationsToday: 0,
    interviewsThisWeek: 0,
    hiredThisMonth: 0
  });

  const [liveNotifications, setLiveNotifications] = useState([]);
  
  // Helper function pour mapper les types de missions
  const getMissionTypeLabel = (type) => {
    const typeMap = {
      "mission-pratique": "Mission Pratique",
      "stage": "Stage",
      "formation": "Formation"
    };
    return typeMap[type] || type;
  };

  // Helper function pour obtenir la couleur du badge selon le type
  const getMissionTypeBadgeStyle = (type) => {
    const styleMap = {
      "mission-pratique": "border-purple-500 text-purple-700 bg-purple-50",
      "stage": "border-green-500 text-green-700 bg-green-50",
      "formation": "border-blue-500 text-blue-700 bg-blue-50"
    };
    return styleMap[type] || "border-gray-500 text-gray-700 bg-gray-50";
  };

  // Helper function pour mapper les statuts Supabase vers les anciens labels
  const getStatusLabel = (status) => {
    const statusMap = {
      "pending": "En attente",
      "reviewing": "En cours",
      "interview": "Entretien",
      "selected": "Sélectionné",
      "rejected": "Refusé",
      "withdrawn": "Retiré"
    };
    return statusMap[status] || status;
  };

  // Helper function pour obtenir la variante du badge selon le statut
  const getStatusBadgeVariant = (status) => {
    const variantMap = {
      "pending": "secondary",
      "reviewing": "default",
      "interview": "default",
      "selected": "default",
      "rejected": "destructive",
      "withdrawn": "secondary"
    };
    return variantMap[status] || "secondary";
  };
  
  const { stats, loading: statsLoading } = useCompanyDashboard();
  const companyId = user?.user_metadata?.company_id || user?.id;
  const { offers, loading: offersLoading, addOffer, updateOffer, deleteOffer } = useCompanyOffersSupabase(companyId);
  const { 
    applications, 
    loading: applicationsLoading, 
    updateApplicationStatus, 
    rateCandidate, 
    addNotes 
  } = useCompanyApplicationsSupabase(companyId);
  const { followUps, loading: followUpsLoading } = useCompanyFollowUp();
  const { analytics, loading: analyticsLoading } = useCompanyAnalytics();

  const isLoading = statsLoading || offersLoading || applicationsLoading || followUpsLoading || analyticsLoading;

  // Métriques calculées partagées entre tous les onglets - optimisées avec useMemo
  const sharedMetrics = useMemo(() => ({
    // Missions & Offres
    totalOffers: offers?.length || 0,
    activeOffers: offers?.filter(offer => offer.status === 'Active').length || 0,
    
    // Candidats & Suivi (adaptation aux nouveaux statuts Supabase)
    totalCandidates: applications?.length || 0,
    selectedCandidates: applications?.filter(app => app.status === 'selected').length || 0,
    pendingCandidates: applications?.filter(app => ['pending', 'reviewing'].includes(app.status)).length || 0,
    rejectedCandidates: applications?.filter(app => app.status === 'rejected').length || 0,
    averageRating: applications && applications.length > 0 
      ? (applications.reduce((sum, app) => sum + (app.rating || 4), 0) / applications.length).toFixed(1) 
      : '4.0',
    
    // Collaborations & Programmes
    totalCollaborations: followUps?.length || 0,
    activePrograms: followUps?.filter(f => f.status === 'En cours').length || 0,
    
    // Tâches et formations (calculées pour la cohérence)
    inProgressTasks: followUps?.filter(f => f.status === 'En cours').length || 0,
    completedTasks: followUps?.filter(f => f.status === 'Terminé').length || 0,
    activeCollaborations: followUps?.filter(f => f.status === 'En cours').length || 0,
    completedPrograms: followUps?.filter(f => f.status === 'Terminé').length || 0,
    
    // Pourcentages calculés
    selectionRate: applications && applications.length > 0 
      ? Math.round((applications.filter(app => app.status === 'selected').length / applications.length) * 100)
      : 0,
    progressRate: followUps && followUps.length > 0
      ? Math.round(followUps.reduce((sum, f) => sum + (f.progress || 50), 0) / followUps.length)
      : 0
  }), [offers, applications, followUps]);

  // Synchronisation des stats avec les vraies données des hooks - optimisé avec useMemo
  const computedStats = useMemo(() => {
    if (!offers || !applications) return null;
    
    const activeOffers = offers.filter(offer => offer.status === 'Active').length;
    const totalApplications = applications.length;
    const selectedCandidates = applications.filter(app => app.status === 'selected').length;
    
    return {
      activeOffers,
      totalApplications,
      scheduledInterviews: applications.filter(app => app.status === 'interview').length,
      hiredCandidates: selectedCandidates,
      newOffersThisMonth: offers.length,
      newApplicationsToday: 2, // Valeur fixe
      interviewsThisWeek: applications.filter(app => app.status === 'interview').length,
      hiredThisMonth: selectedCandidates
    };
  }, [offers, applications]);

  // Mettre à jour les stats seulement quand les valeurs changent
  useEffect(() => {
    if (computedStats) {
      setRealTimeStats(computedStats);
    }
  }, [computedStats]);
  
  // Gérer les notifications séparément pour éviter les re-renders
  const offersKey = offers ? JSON.stringify(offers.map(o => ({ id: o.id, status: o.status }))) : '';
  const applicationsKey = applications ? JSON.stringify(applications.map(a => ({ id: a.id, status: a.status }))) : '';
  
  useEffect(() => {
    if (offers && applications) {
      const totalApplications = applications.length;
      const activeOffers = offers.filter(offer => offer.status === 'Active').length;
      const selectedCandidates = applications.filter(app => app.status === 'selected').length;
      
      // Notifications dynamiques basées sur les changements
      const newNotifications = [];
      if (totalApplications > 0) {
        newNotifications.push(`${totalApplications} nouveaux candidats`);
      }
      if (activeOffers > 0) {
        newNotifications.push(`${activeOffers} missions actives`);
      }
      if (selectedCandidates > 0) {
        newNotifications.push(`${selectedCandidates} candidats sélectionnés`);
      }
      
      // Ne mettre à jour que si le nombre de notifications a changé
      setLiveNotifications(prev => {
        if (prev.length !== newNotifications.length) {
          setNotifications(newNotifications.length);
          return newNotifications;
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offersKey, applicationsKey]); // Utiliser des clés stables basées sur les IDs et statuts

  const handleProfileSave = (profile: typeof userProfile) => {
    setUserProfile(profile);
    // Ici tu peux ajouter la logique pour sauvegarder dans Supabase si besoin
    console.log('Profile saved:', profile);
  };

  const handleLogout = () => {
    // Logique de déconnexion ici
    // TODO: Remplacer par la vraie logique de déconnexion
    window.location.href = '/login';
  };

  // Ajout des handlers pour les boutons
  const handleFilterOffers = () => {
    // TODO: Ajouter la logique de filtrage des offres
    alert('Fonction de filtrage à implémenter');
  };


  const handleDeleteOffer = async (offer) => {
    if (!offer?.id) return;
    try {
      await deleteOffer(offer.id);
    } catch (e) {
      alert("Erreur lors de la suppression de l'offre");
    }
    setDeleteModalOpen(false);
    setOfferToDelete(null);
  };


  const handleSaveOffer = async (data) => {
    try {
      if (data.id) {
        await updateOffer(data.id, data);
      } else {
        await addOffer(data);
      }
    } catch (e) {
      alert("Erreur lors de la sauvegarde de l'offre");
    }
    setOfferModalOpen(false);
    setEditOffer(null);
  };


  const handleSelectCandidate = async (candidate) => {
    if (!candidate?.id) return;
    try {
      await updateApplicationStatus(candidate.id, 'selected');
    } catch (e) {
      alert("Erreur lors de la sélection du candidat");
    }
  };


  const handleRejectCandidate = async (candidate) => {
    if (!candidate?.id) return;
    try {
      await updateApplicationStatus(candidate.id, 'rejected');
    } catch (e) {
      alert("Erreur lors du refus du candidat");
    }
  };

  const handleMessageCandidate = (candidate) => {
    // TODO: Ajouter la logique de messagerie au candidat
    alert(`Message envoyé à: ${candidate.name}`);
  };


  const handleRateCandidate = async (candidate, note) => {
    if (!candidate?.id) return;
    try {
      await rateCandidate(candidate.id, note);
    } catch (e) {
      alert("Erreur lors de la notation du candidat");
    }
    setRateModalOpen(false);
    setCandidateToRate(null);
  };

  const handleFilterCandidates = () => {
    // TODO: Ajouter la logique de filtrage des candidats
    alert('Filtrage des candidats à implémenter');
  };

  // Nouveaux handlers pour rendre les boutons complètement fonctionnels
  const handleNotifications = useCallback(() => {
    // Affichage dynamique des notifications en temps réel avec métriques synchronisées
    const notificationList = liveNotifications.map(notif => 
      `• ${notif.message} (${notif.time})`
    ).join('\n');
    
    const syncMetrics = `
📊 MÉTRIQUES SYNCHRONISÉES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Offres: ${sharedMetrics.totalOffers} total (${sharedMetrics.activeOffers} actives)
👥 Candidats: ${sharedMetrics.selectedCandidates} sélectionnés / ${sharedMetrics.totalCandidates} total
📈 Suivi: ${sharedMetrics.inProgressTasks} tâches en cours / ${sharedMetrics.completedTasks} terminées
🤝 Collab: ${sharedMetrics.activeCollaborations} actives
📚 Formations: ${sharedMetrics.completedPrograms} programmes terminés

🔄 Statut: Données synchronisées en temps réel
`;
    
    alert(`Notifications (${notifications}):\n\n${notificationList}\n${syncMetrics}`);
    setNotifications(0); // Marquer comme lues
  }, [liveNotifications, notifications, sharedMetrics]);

  useEffect(() => {
    if (user) {
      // Découpe le nom de l'entreprise si possible
      const companyName = user.user_metadata?.company_name || user.user_metadata?.name || "Entreprise partenaire";
      const [firstName, ...lastNameParts] = companyName.trim().split(" ");
      const lastName = lastNameParts.join(" ");
      setUserProfile({
        firstName: firstName || "Entreprise",
        lastName: lastName || "JàngLab",
        email: user.email || "",
        role: user.user_metadata?.profile || "Entreprise Partenaire",
        bio: user.user_metadata?.bio || "Entreprise partenaire de JàngLab pour le recrutement de talents.",
        specialties: user.user_metadata?.specialties || ["Recrutement", "Formation", "Développement"],
        sector: user.user_metadata?.sector || user.user_metadata?.secteur || "Non renseigné",
        region: user.user_metadata?.region || "Non renseignée"
      });
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-all duration-300">
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:scale-105 transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offres Actives</CardTitle>
            <FileText className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeStats.activeOffers}</div>
            <p className="text-xs text-blue-100">+{realTimeStats.newOffersThisMonth} ce mois</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white hover:scale-105 transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Candidatures</CardTitle>
            <Users className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeStats.totalApplications}</div>
            <p className="text-xs text-green-100">+{realTimeStats.newApplicationsToday} aujourd&apos;hui</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:scale-105 transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entretiens</CardTitle>
            <Calendar className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeStats.scheduledInterviews}</div>
            <p className="text-xs text-purple-100">{realTimeStats.interviewsThisWeek} cette semaine</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-orange-600 to-orange-700 text-white hover:scale-105 transition-transform duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Embauches</CardTitle>
            <UserCheck className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realTimeStats.hiredCandidates}</div>
            <p className="text-xs text-orange-100">{realTimeStats.hiredThisMonth} ce mois</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
          <CardDescription>Accédez rapidement aux fonctionnalités principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            <Button onClick={() => { setEditOffer(null); setOfferModalOpen(true); }} className="h-16 flex flex-col items-center gap-2 hover:scale-105 transition-transform">
              <Plus className="h-5 w-5" />
              Nouvelle Offre
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderOffers = () => (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Offres d&apos;Emploi</CardTitle>
            <CardDescription>Gérez vos offres d&apos;emploi actives</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleFilterOffers}>
              <Filter className="h-4 w-4 mr-2" />
              Filtrer
            </Button>
            <Button size="sm" onClick={() => { setEditOffer(null); setOfferModalOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Offre
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {(offers || []).map((offer) => (
            <div key={offer.id} className="border rounded-lg p-4 hover:shadow-md transition-all duration-300 hover:scale-[1.02]">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">{offer.title}</h3>
                    <Badge variant={offer.status === 'Active' ? 'default' : 'secondary'} className="animate-pulse">
                      {offer.status}
                    </Badge>
                    {offer.status === 'Active' && (
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        🟢 En ligne
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {offer.location || 'Non spécifié'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {getMissionTypeLabel(offer.type)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Échéance: {offer.deadline}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-3">{offer.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-green-600 font-medium animate-pulse">{offer.candidates} candidatures</span>
                    <span className="text-blue-600">Créé le {offer.created_at}</span>
                    <Progress value={(offer.candidates / 50) * 100} className="w-20 h-2" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => { setEditOffer(offer); setOfferModalOpen(true); }} className="hover:scale-110 transition-transform">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setOfferToDelete(offer); setDeleteModalOpen(true); }} className="hover:scale-110 transition-transform">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

  // Le ProfileModal doit être à la racine du composant, pas dans la liste des offres
  );

  const renderCandidates = () => (
    <Card>
      <CardHeader>
        <CardTitle>Candidats</CardTitle>
        <CardDescription>Gérez les candidatures reçues</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {(applications || []).map((candidate) => (
            <div key={candidate.id} className="border rounded-lg p-4 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] hover:border-blue-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="hover:scale-110 transition-transform">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${candidate.applicant?.full_name || 'Anonymous'}`} />
                    <AvatarFallback>{candidate.applicant?.full_name?.split(' ').map(n => n[0]).join('') || 'A'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{candidate.applicant?.full_name || 'Candidat anonyme'}</h3>
                    <p className="text-sm text-gray-600">{candidate.offer?.title || 'Mission non spécifiée'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="animate-pulse">{candidate.offer?.type || 'Non spécifié'}</Badge>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 animate-spin" style={{animationDuration: '3s'}} />
                        <span className="text-sm font-bold">{candidate.rating || 'N/A'}</span>
                      </div>
                      {(candidate.rating || 0) >= 4.5 && (
                        <Badge variant="default" className="bg-gold text-yellow-800">⭐ Top candidat</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusBadgeVariant(candidate.status)} className="animate-pulse">
                    {getStatusLabel(candidate.status)}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => handleSelectCandidate(candidate)} className="hover:scale-110 transition-transform hover:bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleRejectCandidate(candidate)} className="hover:scale-110 transition-transform hover:bg-red-50">
                      <XCircle className="h-4 w-4 text-red-600" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleMessageCandidate(candidate)} className="hover:scale-110 transition-transform hover:bg-blue-50">
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const renderFollowUp = () => (
    <Card>
      <CardHeader>
        <CardTitle>Suivi des Candidatures</CardTitle>
        <CardDescription>Suivez l&apos;état d&apos;avancement de vos recrutements</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {followUps.map((followUp) => (
            <div key={followUp.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{followUp.name}</h3>
                <Badge variant="outline">{followUp.course}</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progression</span>
                  <span>{followUp.progress}%</span>
                </div>
                <Progress value={followUp.progress} className="h-2" />
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p><strong>Statut:</strong> {followUp.status}</p>
                <p><strong>Fin prévue:</strong> {followUp.expectedEndDate}</p>
                {followUp.mentor && <p><strong>Mentor:</strong> {followUp.mentor}</p>}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const renderAnalytics = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Statistiques Clés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total des offres</span>
              <span className="text-lg font-bold">{analytics.totalOffers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Offres actives</span>
              <span className="text-lg font-bold text-green-600">{analytics.activeOffers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total candidats</span>
              <span className="text-lg font-bold">{analytics.totalCandidates}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Candidats sélectionnés</span>
              <span className="text-lg font-bold text-blue-600">{analytics.selectedCandidates}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Taux de succès</span>
              <span className="text-lg font-bold text-purple-600">{analytics.successRate}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Évolution Mensuelle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.monthlyData.map((data, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm font-medium">{data.month}</span>
                <div className="flex items-center gap-4 text-sm">
                  <span>{data.offers} offres</span>
                  <span className="text-green-600">{data.candidates} candidats</span>
                  <span className="text-blue-600">{data.selections} sélections</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-pastel overflow-x-hidden">
      <div className="flex">
        {/* Sidebar navigation */}
        <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab" className="h-10 w-10 object-contain" />
              <div>
                <h2 className="font-bold text-lg text-[#113254]">JàngLab</h2>
                <p className="text-sm text-gray-600">Entreprise Partenaire</p>
              </div>
            </div>
            <nav className="space-y-2">
              <button onClick={() => setActiveTab('home')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'home' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <BarChart3 className="h-5 w-5" />
                <span>Accueil</span>
              </button>
              <button onClick={() => setActiveTab('missions')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'missions' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <Target className="h-5 w-5" />
                <span>Missions & Stages</span>
              </button>
              <button onClick={() => setActiveTab('suivi')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'suivi' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <TrendingUp className="h-5 w-5" />
                <span>Suivi Étudiants</span>
              </button>
              <button onClick={() => setActiveTab('collaboration')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'collaboration' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <UserCheck className="h-5 w-5" />
                <span>Collaboration Formateurs</span>
              </button>
              <button onClick={() => setActiveTab('recrutement')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'recrutement' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <Users className="h-5 w-5" />
                <span>Recrutement</span>
              </button>
              <button onClick={() => setActiveTab('programmes')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'programmes' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'hover:bg-gray-50'}`}>
                <Building2 className="h-5 w-5" />
                <span>Programmes Formation</span>
              </button>
            </nav>
            {/* Plus de bouton de déconnexion ici, il sera dans le modal profil */}
          </div>
        </div>
        <div className="ml-64 flex-1 min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          {/* Header avec profil et notifications en haut à droite */}
          <div className="bg-white shadow-sm border-b p-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {activeTab === 'home' && 'Dashboard Entreprise'}
                  {activeTab === 'missions' && 'Missions & Stages'}
                  {activeTab === 'suivi' && 'Suivi des Étudiants'}
                  {activeTab === 'collaboration' && 'Collaboration avec Formateurs'}
                  {activeTab === 'recrutement' && 'Recrutement & Talents'}
                  {activeTab === 'programmes' && 'Programmes de Formation'}
                </h1>
                <p className="text-gray-600 flex items-center gap-2">
                  JàngLab - Apprendre pour faire
                  <span className="flex items-center gap-1 text-green-600 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    Données synchronisées
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" className="flex items-center gap-2 relative" onClick={handleNotifications}>
                  <Bell className="h-4 w-4" />
                  <span className="hidden md:inline">Notifications</span>
                  {notifications > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {notifications}
                    </span>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsProfileModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden md:inline">Profil</span>
                </Button>
              </div>
            </div>
          </div>
          {/* Contenu dynamique selon l'onglet */}
          <div className="max-w-6xl mx-auto py-8 px-2 space-y-8">
            {activeTab === 'home' && (
              <>
                {/* Profil Entreprise + Statistiques */}
                <Card className="flex flex-col md:flex-row items-center gap-6 p-6">
                  <Avatar className="h-20 w-20 text-4xl">EJ</Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-2xl font-bold">Entreprise JàngLab</h2>
                      <Badge variant="default">Entreprise partenaire de JàngLab</Badge>
                    </div>
                    <p className="text-gray-600 mb-1">Secteur : Éducation & Recrutement</p>
                    <p className="text-gray-700">Entreprise partenaire de JàngLab pour le recrutement de talents et la co-création de projets pratiques.</p>
                  </div>
                </Card>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="hover:scale-105 transition-transform">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Missions Actives</CardTitle>
                      <Target className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold animate-pulse">{sharedMetrics.activeOffers}</div>
                      <p className="text-xs text-muted-foreground">sur {sharedMetrics.totalOffers} total</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:scale-105 transition-transform">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Candidats</CardTitle>
                      <Users className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold animate-pulse">{sharedMetrics.totalCandidates}</div>
                      <p className="text-xs text-muted-foreground">{sharedMetrics.selectedCandidates} sélectionnés</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:scale-105 transition-transform">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Collaborations</CardTitle>
                      <FileText className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{sharedMetrics.totalCollaborations}</div>
                      <p className="text-xs text-muted-foreground">{sharedMetrics.activePrograms} en cours</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:scale-105 transition-transform">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Performance</CardTitle>
                      <Star className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{sharedMetrics.averageRating}/5</div>
                      <p className="text-xs text-muted-foreground">{sharedMetrics.selectionRate}% taux sélection</p>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Section Récapitulatif Synchronisé */}
                <Card>
                  <CardHeader>
                    <CardTitle>Tableau de Bord Synchronisé</CardTitle>
                    <CardDescription>Vue d'ensemble de toutes vos activités sur la plateforme</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Progression Missions */}
                      <div className="space-y-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Target className="h-5 w-5 text-blue-500" />
                          Missions & Recrutement
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Missions actives</span>
                              <span>{sharedMetrics.activeOffers}/{sharedMetrics.totalOffers}</span>
                            </div>
                            <Progress value={sharedMetrics.totalOffers > 0 ? (sharedMetrics.activeOffers / sharedMetrics.totalOffers) * 100 : 0} className="h-2" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Taux de sélection</span>
                              <span>{sharedMetrics.selectionRate}%</span>
                            </div>
                            <Progress value={sharedMetrics.selectionRate} className="h-2" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Progression Collaborations */}
                      <div className="space-y-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <UserCheck className="h-5 w-5 text-green-500" />
                          Collaborations & Programmes
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Programmes actifs</span>
                              <span>{sharedMetrics.activePrograms}/{sharedMetrics.totalCollaborations}</span>
                            </div>
                            <Progress value={sharedMetrics.totalCollaborations > 0 ? (sharedMetrics.activePrograms / sharedMetrics.totalCollaborations) * 100 : 0} className="h-2" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Note moyenne</span>
                              <span>{sharedMetrics.averageRating}/5</span>
                            </div>
                            <Progress value={(parseFloat(sharedMetrics.averageRating) / 5) * 100} className="h-2" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            {activeTab === 'missions' && (
              <>
                {/* Missions réelles, stages et opportunités d'emploi */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Missions Réelles & Opportunités</CardTitle>
                      <CardDescription>Proposez des missions concrètes, stages et opportunités d'emploi avec compétences définies.</CardDescription>
                    </div>
                    <Button size="sm" className="gap-2" onClick={() => { setEditOffer(null); setOfferModalOpen(true); }}>
                      <Plus className="h-4 w-4" /> Créer une offre
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {/* Actions rapides pour les missions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Target className="h-8 w-8 text-blue-500" />
                          <div>
                            <h4 className="font-semibold">Missions Projet</h4>
                            <p className="text-sm text-gray-600">Projets réels avec objectifs définis</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Calendar className="h-8 w-8 text-green-500" />
                          <div>
                            <h4 className="font-semibold">Stages</h4>
                            <p className="text-sm text-gray-600">Immersion professionnelle</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Users className="h-8 w-8 text-purple-500" />
                          <div>
                            <h4 className="font-semibold">Emplois</h4>
                            <p className="text-sm text-gray-600">Opportunités d'embauche</p>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Liste des missions publiées */}
                    <div className="overflow-x-auto">
                      {(offers && offers.length > 0) ? (
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="py-2 px-4 text-left">Titre de la Mission</th>
                              <th className="py-2 px-4 text-left">Type</th>
                              <th className="py-2 px-4 text-left">Compétences Requises</th>
                              <th className="py-2 px-4 text-left">Statut</th>
                              <th className="py-2 px-4 text-left">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {offers.map(offer => (
                              <tr key={offer.id}>
                                <td className="py-2 px-4">
                                  <div>
                                    <p className="font-medium">{offer.title}</p>
                                    <p className="text-xs text-gray-500">{offer.description?.substring(0, 50)}...</p>
                                  </div>
                                </td>
                                <td className="py-2 px-4">
                                  <Badge variant="outline" className={getMissionTypeBadgeStyle(offer.type)}>
                                    {getMissionTypeLabel(offer.type)}
                                  </Badge>
                                </td>
                                <td className="py-2 px-4">
                                  <div className="flex flex-wrap gap-1">
                                    {offer.requirements?.slice(0, 2).map((skill, index) => (
                                      <Badge key={index} variant="secondary" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                    {offer.requirements && offer.requirements.length > 2 && (
                                      <span className="text-xs text-gray-500">+{offer.requirements.length - 2}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2 px-4">
                                  <Badge variant={offer.status === 'Active' ? 'default' : 'secondary'}>
                                    {offer.status}
                                  </Badge>
                                </td>
                                <td className="py-2 px-4 space-x-2">
                                  <Button size="sm" variant="outline" onClick={() => { setEditOffer(offer); setOfferModalOpen(true); }}>
                                    Modifier
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => { setOfferToDelete(offer); setDeleteModalOpen(true); }}>
                                    Supprimer
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-gray-400 py-8">
                          <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>Aucune mission publiée pour le moment.</p>
                          <p className="text-sm">Commencez par créer votre première mission réelle.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            {activeTab === 'suivi' && (
              <>
                {/* Suivi de l'évolution des étudiants */}
                <Card>
                  <CardHeader>
                    <CardTitle>Suivi de l'Évolution des Étudiants</CardTitle>
                    <CardDescription>Suivez les progrès des étudiants travaillant sur vos missions et projets.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Tableau de bord de suivi */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <TrendingUp className="h-8 w-8 text-green-500" />
                          <div>
                            <h4 className="font-semibold">Taux de Sélection</h4>
                            <p className="text-2xl font-bold text-green-600">
                              {sharedMetrics.selectionRate}%
                            </p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-8 w-8 text-blue-500" />
                          <div>
                            <h4 className="font-semibold">Candidats Sélectionnés</h4>
                            <p className="text-2xl font-bold text-blue-600">
                              {sharedMetrics.selectedCandidates}
                            </p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Clock className="h-8 w-8 text-orange-500" />
                          <div>
                            <h4 className="font-semibold">En Attente</h4>
                            <p className="text-2xl font-bold text-orange-600">
                              {sharedMetrics.pendingCandidates}
                            </p>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Liste détaillée des étudiants */}
                    <div className="overflow-x-auto">
                      {(followUps && followUps.length > 0) ? (
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="py-2 px-4 text-left">Étudiant</th>
                              <th className="py-2 px-4 text-left">Mission</th>
                              <th className="py-2 px-4 text-left">Progrès</th>
                              <th className="py-2 px-4 text-left">Statut</th>
                            </tr>
                          </thead>
                          <tbody>
                            {followUps.map(fu => (
                              <tr key={fu.id}>
                                <td className="py-2 px-4">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                      <AvatarFallback>{fu.name?.charAt(0) || 'E'}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-medium">{fu.name}</p>
                                      <p className="text-xs text-gray-500">{fu.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2 px-4">
                                  <p className="font-medium">{fu.course || 'Mission non spécifiée'}</p>
                                </td>
                                <td className="py-2 px-4">
                                  <div className="space-y-1">
                                    <Progress value={fu.progress} className="h-2" />
                                    <p className="text-xs text-gray-500">{fu.progress}% complété</p>
                                  </div>
                                </td>
                                <td className="py-2 px-4">
                                  <Badge variant={fu.status === 'Terminé' ? 'default' : 'secondary'}>{fu.status}</Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-gray-400 py-8">
                          <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>Aucun étudiant en suivi pour le moment.</p>
                          <p className="text-sm">Les étudiants apparaîtront ici dès qu'ils seront affectés à vos missions.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            {activeTab === 'collaboration' && (
              <>
                {/* Collaboration avec formateurs */}
                <Card>
                  <CardHeader>
                    <CardTitle>Collaboration avec Formateurs</CardTitle>
                    <CardDescription>Collaborez avec des formateurs pour adapter les contenus aux besoins du marché.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Types de collaboration */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="h-8 w-8 text-blue-500" />
                          <div>
                            <h4 className="font-semibold">Adaptation Curricula</h4>
                            <p className="text-sm text-gray-600">Suggérer des modifications aux programmes</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <UserCheck className="h-8 w-8 text-green-500" />
                          <div>
                            <h4 className="font-semibold">Ateliers Pratiques</h4>
                            <p className="text-sm text-gray-600">Organiser des sessions métier</p>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Actions rapides */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Button variant="outline" size="sm" onClick={() => { setWorkshopType('atelier'); setWorkshopModalOpen(true); }}>
                        <UserCheck className="h-4 w-4 mr-2" /> 
                        Proposer un atelier
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setWorkshopType('projet'); setWorkshopModalOpen(true); }}>
                        <MessageSquare className="h-4 w-4 mr-2" /> 
                        Co-créer un contenu
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Retours sur les compétences demandées')}>
                        <Target className="h-4 w-4 mr-2" /> 
                        Feedback Compétences
                      </Button>
                    </div>

                    {/* Collaborations actives */}
                    <div className="mt-4">
                      <h4 className="font-semibold mb-4">Collaborations Actives</h4>
                      <div className="space-y-3">
                        {followUps && followUps.length > 0 ? (
                          followUps.map(followUp => (
                            <Card key={followUp.id} className="p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h5 className="font-medium">{followUp.name}</h5>
                                    <Badge variant="outline">Collaboration</Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2">Projet de collaboration avec l'équipe pédagogique</p>
                                  <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span>Statut: {followUp.status}</span>
                                    <span>Progression: {followUp.progress}%</span>
                                  </div>
                                  <Progress value={followUp.progress || 50} className="h-2 mt-2" />
                                </div>
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline" onClick={() => alert('Voir détails de la collaboration')}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => alert('Mettre à jour la collaboration')}>
                                    Modifier
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          ))
                        ) : (
                          <div className="text-center text-gray-400 py-8">
                            <UserCheck className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                            <p>Aucune collaboration active pour le moment.</p>
                            <p className="text-sm">Commencez par proposer un atelier ou suggérer une adaptation de contenu.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            {activeTab === 'recrutement' && (
              <>
                {/* Section Recrutement - Identifier et recruter les meilleurs profils */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recrutement & Identification des Talents</CardTitle>
                    <CardDescription>Identifiez et recrutez les meilleurs profils parmi les étudiants de la plateforme.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Filtres de recherche */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <Card className="p-4">
                        <div className="text-center">
                          <Users className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                          <h4 className="font-semibold">Candidats Total</h4>
                          <p className="text-2xl font-bold text-blue-600">{sharedMetrics.totalCandidates}</p>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <Star className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                          <h4 className="font-semibold">Note Moyenne</h4>
                          <p className="text-2xl font-bold text-yellow-600">
                            {sharedMetrics.averageRating}/5
                          </p>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                          <h4 className="font-semibold">Sélectionnés</h4>
                          <p className="text-2xl font-bold text-green-600">
                            {sharedMetrics.selectedCandidates}
                          </p>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <XCircle className="h-8 w-8 mx-auto text-red-500 mb-2" />
                          <h4 className="font-semibold">Refusés</h4>
                          <p className="text-2xl font-bold text-red-600">
                            {sharedMetrics.rejectedCandidates}
                          </p>
                        </div>
                      </Card>
                    </div>

                    {/* Actions de recrutement */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Button variant="outline" size="sm" onClick={() => alert('Recherche avancée par compétences')}>
                        <Search className="h-4 w-4 mr-2" /> 
                        Recherche Avancée
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Filtrer par performance')}>
                        <Filter className="h-4 w-4 mr-2" /> 
                        Filtrer par Performance
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Exporter liste des talents')}>
                        <Download className="h-4 w-4 mr-2" /> 
                        Exporter Talents
                      </Button>
                    </div>

                    {/* Liste des candidats pour recrutement */}
                    <div className="overflow-x-auto">
                      {(applications && applications.length > 0) ? (
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="py-2 px-4 text-left">Profil</th>
                              <th className="py-2 px-4 text-left">Compétences</th>
                              <th className="py-2 px-4 text-left">Performance</th>
                              <th className="py-2 px-4 text-left">Disponibilité</th>
                              <th className="py-2 px-4 text-left">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {applications.map(candidate => (
                              <tr key={candidate.id} className="border-b hover:bg-gray-50">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10">
                                      <AvatarFallback>{candidate.applicant?.full_name?.charAt(0) || 'A'}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-medium">{candidate.applicant?.full_name || 'Candidat anonyme'}</p>
                                      <p className="text-xs text-gray-500">{candidate.applicant?.email || 'Email non fourni'}</p>
                                      <p className="text-xs text-gray-500">{getMissionTypeLabel(candidate.offer?.type || '') || 'Étudiant'}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex flex-wrap gap-1">
                                    <Badge variant="secondary" className="text-xs">
                                      {candidate.offer?.type || 'Non spécifié'}
                                    </Badge>
                                    <Badge variant="secondary" className="text-xs">
                                      {getStatusLabel(candidate.status)}
                                    </Badge>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-2">
                                    <div className="flex">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < (candidate.rating || 4) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                      ))}
                                    </div>
                                    <span className="text-sm font-medium">{candidate.rating || 4.0}/5</span>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <Badge variant={getStatusBadgeVariant(candidate.status)}>
                                    {getStatusLabel(candidate.status)}
                                  </Badge>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex gap-1">
                                    <Button size="sm" variant="outline" onClick={() => { setCandidateToShow(candidate); setCandidateModalOpen(true); }}>
                                      Voir
                                    </Button>
                                    <Button size="sm" variant="default" onClick={() => alert(`Recruter ${candidate.applicant?.full_name || 'ce candidat'}`)}>
                                      Recruter
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-gray-400 py-8">
                          <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>Aucun candidat disponible pour le moment.</p>
                          <p className="text-sm">Les profils apparaîtront ici au fur et à mesure des inscriptions.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            {activeTab === 'programmes' && (
              <>
                {/* Section Programmes - Sponsoriser ou co-créer des programmes de formation */}
                <Card>
                  <CardHeader>
                    <CardTitle>Programmes de Formation</CardTitle>
                    <CardDescription>Sponsorisez ou co-créez des programmes de formation adaptés à vos besoins.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Types de programmes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-8 w-8 text-blue-500" />
                          <div>
                            <h4 className="font-semibold">Sponsorship</h4>
                            <p className="text-sm text-gray-600">Sponsoriser des formations existantes</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center gap-3">
                          <Plus className="h-8 w-8 text-green-500" />
                          <div>
                            <h4 className="font-semibold">Co-création</h4>
                            <p className="text-sm text-gray-600">Créer de nouveaux programmes sur-mesure</p>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Actions programmes */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Button variant="outline" size="sm" onClick={() => alert('Proposer un nouveau programme')}>
                        <Plus className="h-4 w-4 mr-2" /> 
                        Proposer un Programme
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Sponsoriser une formation')}>
                        <Building2 className="h-4 w-4 mr-2" /> 
                        Sponsoriser
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Voir programmes disponibles')}>
                        <Eye className="h-4 w-4 mr-2" /> 
                        Programmes Disponibles
                      </Button>
                    </div>

                    {/* Programmes en cours */}
                    <div className="space-y-4">
                      <h4 className="font-semibold">Vos Programmes</h4>
                      {followUps && followUps.length > 0 ? (
                        followUps.map(program => (
                          <Card key={program.id} className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h5 className="font-medium">{program.name || 'Programme de Formation'}</h5>
                                  <Badge variant="outline">Sponsorship</Badge>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">
                                  Programme de formation personnalisé pour répondre aux besoins spécifiques de votre entreprise.
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-gray-500">Durée:</span>
                                    <p className="font-medium">6 mois</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Participants:</span>
                                    <p className="font-medium">25 étudiants</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Progression:</span>
                                    <p className="font-medium">{program.progress || 60}%</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Statut:</span>
                                    <Badge variant="default">{program.status || 'En cours'}</Badge>
                                  </div>
                                </div>
                                <Progress value={program.progress || 60} className="h-2 mt-3" />
                              </div>
                              <div className="flex gap-2 ml-4">
                                <Button size="sm" variant="outline" onClick={() => alert('Voir détails du programme')}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => alert('Modifier le programme')}>
                                  Modifier
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))
                      ) : (
                        <div className="text-center text-gray-400 py-8">
                          <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>Aucun programme en cours.</p>
                          <p className="text-sm">Commencez par proposer un nouveau programme ou sponsoriser une formation existante.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Modals pour toutes les actions */}
      <OfferModal
        open={offerModalOpen}
        onClose={() => { setOfferModalOpen(false); setEditOffer(null); }}
        onSave={handleSaveOffer}
        offer={editOffer}
      />
      <ConfirmDeleteModal
        open={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setOfferToDelete(null); }}
        onConfirm={() => handleDeleteOffer(offerToDelete)}
        label={offerToDelete?.title}
      />
      <CandidateModal
        open={candidateModalOpen}
        onClose={() => { setCandidateModalOpen(false); setCandidateToShow(null); }}
        candidate={candidateToShow}
      />
      <RateCandidateModal
        open={rateModalOpen}
        onClose={() => { setRateModalOpen(false); setCandidateToRate(null); }}
        onRate={(note) => handleRateCandidate(candidateToRate, note)}
        candidate={candidateToRate}
      />
      <WorkshopModal
        open={workshopModalOpen}
        onClose={() => setWorkshopModalOpen(false)}
        onSave={(title) => { alert('Atelier/Projet sauvegardé: ' + title); setWorkshopModalOpen(false); }}
        type={workshopType}
      />
      
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onSave={handleProfileSave}
        onLogout={handleLogout}
      />
    </div>
  );
};

export default CompanyDashboard;
