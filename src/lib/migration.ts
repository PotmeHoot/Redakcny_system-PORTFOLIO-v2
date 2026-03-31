import { db, collection, setDoc, doc, getDocs, OperationType, handleFirestoreError } from "./firebase";
import { Project } from "../types/portfolio";

export async function migrateToFirestore(projects: Project[]) {
  const projectsCollection = collection(db, "projects");
  
  // Check if projects already exist in Firestore to avoid overwriting
  const snapshot = await getDocs(projectsCollection);
  if (!snapshot.empty) {
    console.log("Firestore already has projects. Skipping migration.");
    return;
  }

  console.log(`Migrating ${projects.length} projects to Firestore...`);

  for (const project of projects) {
    try {
      // Ensure project has required Firebase fields
      const firebaseProject: Project = {
        ...project,
        status: project.status || (project.visible ? 'published' : 'draft'),
        createdAt: project.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "projects", project.id), firebaseProject);
      console.log(`Migrated project: ${project.title}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `projects/${project.id}`);
    }
  }

  console.log("Migration complete.");
}
