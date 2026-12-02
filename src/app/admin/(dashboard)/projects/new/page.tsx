import ProjectForm from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  return (
    <>
      <p className="section-label">PROJECTS</p>
      <h1>Add a <em>project.</em></h1>
      <p className="dash-sub">
        Fill in only what is true. You can edit everything later.
      </p>
      <ProjectForm />
    </>
  );
}
