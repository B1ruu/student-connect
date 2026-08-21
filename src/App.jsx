import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  MessageSquare,
  CalendarDays,
  UserCircle,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Code2,
  Megaphone,
  Star,
  Clock3,
  MapPin,
  X,
} from "lucide-react";
import api from "./services/api";
import "./App.css";

const fallbackUser = {
  _id: "fallback-biru",
  name: "Biru",
  role: "B.Tech Undergraduate · 2nd Year",
  skills: ["C", "C++", "JavaScript", "React", "Git", "Problem Solving"],
  interests: ["Technology", "Software Development", "Innovation"],
  bio: "Interested in technology, software development and innovative projects.",
  color: "blue",
};

const fallbackStudents = [
  { _id: "fallback-arjun", name: "Arjun Sharma", role: "Full Stack Developer", skills: ["React", "Node.js", "MongoDB"], match: 96, color: "blue" },
  { _id: "fallback-priya", name: "Priya Nair", role: "UI/UX Designer", skills: ["Figma", "UI/UX", "Research"], match: 91, color: "purple" },
  { _id: "fallback-rahul", name: "Rahul Verma", role: "AI/ML Developer", skills: ["Python", "Machine Learning", "TensorFlow"], match: 87, color: "green" },
];

const fallbackProjects = [
  { _id: "fallback-campus", title: "Smart Campus Assistant", description: "Build an AI-powered assistant for students and campus services.", skills: ["Python", "AI", "React"], members: 3, needed: 2, maxMembers: 5, status: "Open", memberIds: [] },
  { _id: "fallback-marketplace", title: "Student Marketplace", description: "A platform for students to buy, sell and exchange useful items.", skills: ["React", "Node.js", "MongoDB"], members: 2, needed: 2, maxMembers: 4, status: "Open", memberIds: [] },
  { _id: "fallback-fitness", title: "Health & Fitness Tracker", description: "Track workouts, habits and fitness goals in one place.", skills: ["Flutter", "Firebase", "UI/UX"], members: 4, needed: 1, maxMembers: 5, status: "Open", memberIds: [] },
];

function App() {
  const [active, setActive] = useState("Dashboard");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [projectList, setProjectList] = useState(fallbackProjects);
  const [students, setStudents] = useState(fallbackStudents);
  const [currentUser, setCurrentUser] = useState(fallbackUser);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Find Students", icon: Users },
    { name: "Projects", icon: FolderKanban },
    { name: "Messages", icon: MessageSquare },
    { name: "Schedule", icon: CalendarDays },
  ];

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspaceData() {
      try {
        const [users, projects] = await Promise.all([api.users.list(), api.projects.list()]);
        if (cancelled) return;
        const user = users.find((item) => item.name === "Biru") || users[0];
        setCurrentUser(user || fallbackUser);
        setStudents((user ? users.filter((item) => item._id !== user._id) : users).slice(0, 6));
        setProjectList(projects);
        setNotice("Connected to the StudentConnect API.");
      } catch {
        if (!cancelled) setNotice("API unavailable — showing sample data. Start MongoDB and the server to enable persistence.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWorkspaceData();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function addProject(project) {
    try {
      const created = await api.projects.create({ ...project, creatorId: currentUser._id });
      setProjectList((current) => [created, ...current]);
      setNotice("Project created and saved.");
    } catch {
      setProjectList((current) => [{ ...project, _id: `local-${Date.now()}`, members: 1, needed: Math.max(project.maxMembers - 1, 0), memberIds: [currentUser._id], status: "Open" }, ...current]);
      setNotice("Project added locally. Start the API to save it to MongoDB.");
    }
    setShowProjectForm(false);
  }

  async function joinProject(project) {
    if (project.memberIds?.some((id) => String(id) === String(currentUser._id))) {
      setNotice("You are already a member of this project.");
      return;
    }
    try {
      const updated = await api.projects.join(project._id, currentUser._id);
      setProjectList((current) => current.map((item) => item._id === updated._id ? updated : item));
      setNotice(`Joined ${project.title}.`);
    } catch {
      if (project.needed > 0) {
        setProjectList((current) => current.map((item) => item._id === project._id ? { ...item, members: item.members + 1, needed: item.needed - 1, memberIds: [...(item.memberIds || []), currentUser._id] } : item));
        setNotice("Joined locally. Start the API to persist your membership.");
      } else {
        setNotice("This project has no open positions.");
      }
    }
  }

  async function updateProfile(profile) {
    try {
      const updated = await api.users.update(currentUser._id, profile);
      setCurrentUser(updated);
      setNotice("Profile updated and saved.");
    } catch {
      setCurrentUser((current) => ({ ...current, ...profile }));
      setNotice("Profile updated locally. Start the API to persist your changes.");
    }
    setShowProfileForm(false);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><div className="logo-mark">S</div><div><h2>StudentConnect</h2><span>Build. Connect. Grow.</span></div></div>
        <div className="menu">
          <p className="menu-title">MENU</p>
          {menu.map((item) => { const Icon = item.icon; return <button key={item.name} className={active === item.name ? "menu-item active" : "menu-item"} onClick={() => setActive(item.name)}><Icon size={19} /><span>{item.name}</span></button>; })}
          <p className="menu-title profile-title">ACCOUNT</p>
          <button className={active === "My Profile" ? "menu-item active" : "menu-item"} onClick={() => setActive("My Profile")}><UserCircle size={19} /><span>My Profile</span></button>
        </div>
        <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{currentUser.name?.charAt(0) || "B"}</div><div><strong>{currentUser.name}</strong><span>B.Tech Student</span></div></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><h1>{active}</h1><p>{active === "Dashboard" ? "Here's what's happening in your student network." : `Explore ${active.toLowerCase()} and grow your network.`}</p></div>
          <div className="top-actions"><div className="search-box"><Search size={18} /><input placeholder="Search students, projects..." /></div><button className="icon-button" aria-label="Notifications"><Bell size={20} /><span className="notification-dot"></span></button><div className="top-avatar">{currentUser.name?.charAt(0) || "B"}</div></div>
        </header>

        {notice && <div className="notice">{notice}</div>}
        {loading && <div className="loading-bar">Loading students and projects…</div>}
        {active === "Dashboard" && <Dashboard students={students} projects={projectList} setActive={setActive} onJoin={joinProject} currentUser={currentUser} />}
        {active === "Find Students" && <StudentPage students={students} />}
        {active === "Projects" && <ProjectPage projects={projectList} onCreate={() => setShowProjectForm(true)} onJoin={joinProject} currentUser={currentUser} />}
        {active === "Messages" && <MessagePage />}
        {active === "Schedule" && <SchedulePage />}
        {active === "My Profile" && <ProfilePage user={currentUser} onEdit={() => setShowProfileForm(true)} />}
        {showProjectForm && <ProjectForm onClose={() => setShowProjectForm(false)} onCreate={addProject} />}
        {showProfileForm && <ProfileForm user={currentUser} onClose={() => setShowProfileForm(false)} onSave={updateProfile} />}
      </main>
    </div>
  );
}

function Dashboard({ students, projects, setActive, onJoin, currentUser }) {
  return <div className="content">
    <section className="welcome-card"><div><span className="eyebrow">WELCOME BACK 👋</span><h2>Find the right people<br />for your next project.</h2><p>Connect with students who have the skills, interests and availability you need.</p><button className="primary-button" onClick={() => setActive("Find Students")}>Find Students <ArrowUpRight size={17} /></button></div><div className="welcome-graphic"><div className="circle circle-one"></div><div className="circle circle-two"></div><Users size={82} strokeWidth={1.2} /></div></section>
    <section className="stats"><StatCard number="12" label="Active Projects" icon={<FolderKanban />} /><StatCard number="28" label="Student Matches" icon={<Users />} /><StatCard number="6" label="My Teams" icon={<Code2 />} /><StatCard number="14" label="Opportunities" icon={<Megaphone />} /></section>
    <section className="section"><div className="section-heading"><div><h2>Recommended Students</h2><p>Students matched to your skills and interests</p></div><button className="text-button" onClick={() => setActive("Find Students")}>View all <ArrowUpRight size={16} /></button></div><div className="student-grid">{students.map((student) => <StudentCard key={student._id || student.name} student={student} />)}</div></section>
    <section className="section"><div className="section-heading"><div><h2>Projects Looking for Members</h2><p>Join a project and start building something together</p></div><button className="text-button" onClick={() => setActive("Projects")}>View all <ArrowUpRight size={16} /></button></div><div className="project-grid">{projects.slice(0, 3).map((project) => <ProjectCard key={project._id || project.title} project={project} onJoin={onJoin} currentUser={currentUser} />)}</div></section>
  </div>;
}

function StatCard({ number, label, icon }) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div><strong>{number}</strong><span>{label}</span></div></div>; }

function StudentCard({ student }) {
  return <div className="student-card"><div className={`student-avatar ${student.color || "blue"}`}>{student.name.charAt(0)}</div><div className="student-info"><div className="match">{student.match || 85}% Match</div><h3>{student.name}</h3><p>{student.role}</p><div className="skills">{(student.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><button className="outline-button">View Profile</button></div></div>;
}

function ProjectCard({ project, onJoin, currentUser }) {
  const joined = project.memberIds?.some((id) => String(id) === String(currentUser?._id));
  const canJoin = project.status === "Open" && project.needed > 0 && !joined;
  return <div className="project-card"><div className="project-top"><div className="project-icon"><FolderKanban size={20} /></div><span className="open-badge">{project.status || "Open"}</span></div><h3>{project.title}</h3><p>{project.description}</p><div className="skills">{(project.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><div className="project-footer"><span><Users size={15} />{project.members} members</span><span><Plus size={15} />{project.needed} needed</span></div><button className="join-button" disabled={!canJoin} onClick={() => onJoin(project)}>{joined ? "Joined" : project.needed > 0 ? "Join Project" : "Full"}</button></div>;
}

function StudentPage({ students }) {
  return <div className="content"><div className="page-toolbar"><div><h2>Find Students</h2><p>Discover students based on skills and interests.</p></div><button className="primary-button"><Search size={17} />Find Matches</button></div><div className="filter-row"><button className="filter active-filter">All Students</button><button className="filter">Developers</button><button className="filter">Designers</button><button className="filter">AI / ML</button><button className="filter">Available Now</button></div><div className="student-grid large">{[...students, ...students].map((student, index) => <StudentCard key={`${student._id || student.name}-${index}`} student={student} />)}</div></div>;
}

function ProjectPage({ projects, onCreate, onJoin, currentUser }) {
  return <div className="content"><div className="page-toolbar"><div><h2>Projects & Opportunities</h2><p>Find projects, competitions and opportunities to join.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17} />Create Project</button></div><div className="project-grid large">{projects.map((project) => <ProjectCard key={project._id || project.title} project={project} onJoin={onJoin} currentUser={currentUser} />)}</div></div>;
}

function MessagePage() {
  return <div className="content"><div className="message-layout"><div className="conversation-list"><div className="conversation-header"><h2>Messages</h2><button className="icon-button small"><Plus size={18} /></button></div>{["Arjun Sharma", "Priya Nair", "Rahul Verma"].map((name, index) => <div className={`conversation ${index === 0 ? "selected" : ""}`} key={name}><div className="conversation-avatar">{name.charAt(0)}</div><div><strong>{name}</strong><p>{index === 0 ? "Are you free for a meeting?" : "Sounds good!"}</p></div></div>)}</div><div className="chat"><div className="chat-header"><div className="conversation-avatar">A</div><div><strong>Arjun Sharma</strong><span>Online</span></div></div><div className="messages"><div className="message received">Hey! I saw your profile. Want to collaborate on the Smart Campus project?</div><div className="message sent">Sure! I'm interested. What role are you looking for?</div><div className="message received">We're looking for someone comfortable with React and Node.js.</div></div><div className="message-input"><input placeholder="Type a message..." /><button className="primary-button">Send</button></div></div></div></div>;
}

function SchedulePage() {
  return <div className="content"><div className="page-toolbar"><div><h2>Schedule</h2><p>Manage your team meetings and project activities.</p></div><button className="primary-button"><Plus size={17} />Schedule Meeting</button></div><div className="schedule-card"><div className="calendar-icon"><CalendarDays size={28} /></div><div><span className="date-label">TODAY · 6:00 PM</span><h3>Smart Campus Team Meeting</h3><p>Discuss project architecture and assign development tasks.</p><div className="meeting-info"><span><Clock3 size={15} />6:00 PM - 7:00 PM</span><span><Users size={15} />5 participants</span><span><MapPin size={15} />Online</span></div></div></div></div>;
}

function ProfilePage({ user, onEdit }) {
  return <div className="content"><div className="profile-card"><div className="profile-cover"></div><div className="profile-main"><div className="profile-avatar">{user.name?.charAt(0) || "B"}</div><div className="profile-details"><h2>{user.name}</h2><p>{user.role}</p><span>{user.bio}</span></div><button className="outline-button" onClick={onEdit}>Edit Profile</button></div></div><div className="profile-sections"><div className="profile-section"><h3>Skills</h3><div className="profile-skills">{(user.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div></div><div className="profile-section"><h3>Peer Endorsements</h3><div className="endorsement"><Star size={18} /><div><strong>React</strong><p>Endorsed by 6 students</p></div></div><div className="endorsement"><Star size={18} /><div><strong>Problem Solving</strong><p>Endorsed by 4 students</p></div></div></div></div></div>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" role="presentation"><div className="modal" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button className="icon-button small" onClick={onClose} aria-label="Close"><X size={17} /></button></div>{children}</div></div>;
}

function ProjectForm({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: "", description: "", skills: "", maxMembers: 5, category: "Student Project" });
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => { event.preventDefault(); onCreate({ ...form, skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean), maxMembers: Number(form.maxMembers) || 5 }); };
  return <Modal title="Create Project" onClose={onClose}><form className="form" onSubmit={submit}><label>Project title<input name="title" value={form.title} onChange={update} required /></label><label>Description<textarea name="description" value={form.description} onChange={update} rows="4" required /></label><label>Skills <span>(comma separated)</span><input name="skills" value={form.skills} onChange={update} placeholder="React, Node.js, MongoDB" /></label><div className="form-row"><label>Category<input name="category" value={form.category} onChange={update} /></label><label>Team size<input name="maxMembers" type="number" min="1" value={form.maxMembers} onChange={update} /></label></div><div className="form-actions"><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Create Project</button></div></form></Modal>;
}

function ProfileForm({ user, onClose, onSave }) {
  const [form, setForm] = useState({ name: user.name || "", role: user.role || "", bio: user.bio || "", skills: (user.skills || []).join(", "), interests: (user.interests || []).join(", ") });
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => { event.preventDefault(); onSave({ ...form, skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean), interests: form.interests.split(",").map((interest) => interest.trim()).filter(Boolean) }); };
  return <Modal title="Edit Profile" onClose={onClose}><form className="form" onSubmit={submit}><label>Name<input name="name" value={form.name} onChange={update} required /></label><label>Role<input name="role" value={form.role} onChange={update} required /></label><label>Bio<textarea name="bio" value={form.bio} onChange={update} rows="3" /></label><label>Skills <span>(comma separated)</span><input name="skills" value={form.skills} onChange={update} /></label><label>Interests <span>(comma separated)</span><input name="interests" value={form.interests} onChange={update} /></label><div className="form-actions"><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save Changes</button></div></form></Modal>;
}

export default App;

