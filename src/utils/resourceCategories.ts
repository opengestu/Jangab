
export function categorizeResources(resources: any[]) {
  const categorized = {
    all: resources,
    video: [] as any[],
    article: [] as any[],
    exercice: [] as any[],
    cours: [] as any[],
    quiz: [] as any[],
    tp: [] as any[],
    other: [] as any[]
  };

  const categoryCounts = {
    video: 0,
    article: 0,
    exercice: 0,
    cours: 0,
    quiz: 0,
    tp: 0,
    other: 0
  };

  resources.forEach((resource) => {
    const type = (resource.type || "").toLowerCase();
    
    if (type.includes("vidéo") || type.includes("video")) {
      categorized.video.push(resource);
      categoryCounts.video++;
    } else if (type.includes("article") || type.includes("fiche")) {
      categorized.article.push(resource);
      categoryCounts.article++;
    } else if (type.includes("exercice")) {
      categorized.exercice.push(resource);
      categoryCounts.exercice++;
    } else if (type.includes("cours")) {
      categorized.cours.push(resource);
      categoryCounts.cours++;
    } else if (type.includes("quiz") || type.includes("qcm")) {
      categorized.quiz.push(resource);
      categoryCounts.quiz++;
    } else if (type.includes("tp")) {
      categorized.tp.push(resource);
      categoryCounts.tp++;
    } else {
      categorized.other.push(resource);
      categoryCounts.other++;
    }
  });

  return { categorized, categoryCounts };
}

export function getResourcesByCategory(resources: any[], category: string) {
  if (category === "all") {
    return resources;
  }

  return resources.filter((resource) => {
    const type = (resource.type || "").toLowerCase();
    
    switch (category) {
      case "video":
        return type.includes("vidéo") || type.includes("video");
      case "article":
        return type.includes("article") || type.includes("fiche");
      case "exercice":
        return type.includes("exercice");
      case "cours":
        return type.includes("cours");
      case "quiz":
        return type.includes("quiz") || type.includes("qcm");
      case "tp":
        return type.includes("tp");
      default:
        return false;
    }
  });
}
