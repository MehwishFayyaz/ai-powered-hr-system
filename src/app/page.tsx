"use client";

import React, { useEffect, useMemo, useState } from "react";

/*
🚀 AI-Powered HR Management System
✅ Complete HR Solution in One Page
🎯 Features: Job Management, Candidate Tracking, AI Screening, Interview Scheduling, Analytics
💾 No external dependencies - works with Tailwind CSS
*/

type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string; // Full-time, Part-time, Contract
  salary: string;
  description: string;
  requirements: string[];
  createdAt: string;
  status: string; // Active, Closed, Draft
};

type Candidate = {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeText: string;
  appliedFor?: string;
  createdAt: string;
  pipeline: string; // Applied, Screened, Interview, Rejected, Hired
  notes: string;
  skills: string[];
  experience: string;
  aiScore?: number;
};

type Interview = {
  id: string;
  candidateId: string;
  jobId: string;
  datetime: string;
  type: string; // Phone, Video, In-person
  status: string; // Scheduled, Completed, Cancelled
  notes: string;
  feedback?: string;
};

export default function HRSystem() {
  // State Management
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  
  // UI State
  const [currentView, setCurrentView] = useState("dashboard");
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Form States
  const [jobForm, setJobForm] = useState({
    title: "", department: "", location: "", type: "Full-time", 
    salary: "", description: "", requirements: "", status: "Active"
  });
  
  const [candidateForm, setCandidateForm] = useState({
    name: "", email: "", phone: "", resumeText: "", 
    appliedFor: "", experience: "", skills: "", notes: ""
  });

  // LocalStorage Persistence
  useEffect(() => {
    const savedJobs = localStorage.getItem("hr-jobs");
    const savedCandidates = localStorage.getItem("hr-candidates");
    const savedInterviews = localStorage.getItem("hr-interviews");
    
    if (savedJobs) setJobs(JSON.parse(savedJobs));
    if (savedCandidates) setCandidates(JSON.parse(savedCandidates));
    if (savedInterviews) setInterviews(JSON.parse(savedInterviews));
  }, []);

  useEffect(() => { localStorage.setItem("hr-jobs", JSON.stringify(jobs)); }, [jobs]);
  useEffect(() => { localStorage.setItem("hr-candidates", JSON.stringify(candidates)); }, [candidates]);
  useEffect(() => { localStorage.setItem("hr-interviews", JSON.stringify(interviews)); }, [interviews]);

  // Utility Functions
  const generateId = () => Math.random().toString(36).substr(2, 9);
  const getCurrentDateTime = () => new Date().toISOString().slice(0, 16);

  // Job Management Functions
  const addJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim()) return;
    
    const newJob: Job = {
      id: generateId(),
      title: jobForm.title.trim(),
      department: jobForm.department.trim(),
      location: jobForm.location.trim(),
      type: jobForm.type,
      salary: jobForm.salary.trim(),
      description: jobForm.description.trim(),
      requirements: jobForm.requirements.split(",").map(r => r.trim()).filter(Boolean),
      createdAt: new Date().toLocaleDateString(),
      status: jobForm.status
    };
    
    setJobs([newJob, ...jobs]);
    setJobForm({
      title: "", department: "", location: "", type: "Full-time", 
      salary: "", description: "", requirements: "", status: "Active"
    });
  };

  const deleteJob = (jobId: string) => {
    setJobs(jobs.filter(j => j.id !== jobId));
    setCandidates(candidates.map(c => 
      c.appliedFor === jobId ? { ...c, appliedFor: undefined } : c
    ));
  };

  // Candidate Management Functions
  const addCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateForm.name.trim()) return;
    
    const newCandidate: Candidate = {
      id: generateId(),
      name: candidateForm.name.trim(),
      email: candidateForm.email.trim(),
      phone: candidateForm.phone.trim(),
      resumeText: candidateForm.resumeText.trim(),
      appliedFor: candidateForm.appliedFor || undefined,
      createdAt: new Date().toLocaleDateString(),
      pipeline: "Applied",
      notes: candidateForm.notes.trim(),
      skills: candidateForm.skills.split(",").map(s => s.trim()).filter(Boolean),
      experience: candidateForm.experience.trim()
    };
    
    setCandidates([newCandidate, ...candidates]);
    setCandidateForm({
      name: "", email: "", phone: "", resumeText: "", 
      appliedFor: "", experience: "", skills: "", notes: ""
    });
  };

  const deleteCandidate = (candidateId: string) => {
    setCandidates(candidates.filter(c => c.id !== candidateId));
    setInterviews(interviews.filter(i => i.candidateId !== candidateId));
    if (selectedCandidate?.id === candidateId) setSelectedCandidate(null);
  };

  const updateCandidatePipeline = (candidateId: string, newPipeline: string) => {
    setCandidates(candidates.map(c => 
      c.id === candidateId ? { ...c, pipeline: newPipeline } : c
    ));
  };

  // AI Screening Function
  const performAIScreening = (candidate: Candidate) => {
    if (!candidate.appliedFor) return;
    
    const job = jobs.find(j => j.id === candidate.appliedFor);
    if (!job) return;
    
    const resumeText = candidate.resumeText.toLowerCase();
    const jobRequirements = job.requirements.map(req => req.toLowerCase());
    const candidateSkills = candidate.skills.map(skill => skill.toLowerCase());
    
    let matchCount = 0;
    let totalRequirements = jobRequirements.length;
    
    // Check resume text for keywords
    jobRequirements.forEach(req => {
      if (resumeText.includes(req) || candidateSkills.some(skill => skill.includes(req))) {
        matchCount++;
      }
    });
    
    // Calculate AI score
    const aiScore = totalRequirements > 0 ? Math.round((matchCount / totalRequirements) * 100) : 0;
    
    // Update candidate with AI score
    setCandidates(candidates.map(c => 
      c.id === candidate.id 
        ? { ...c, aiScore, pipeline: "Screened" }
        : c
    ));
    
    return aiScore;
  };

  // Interview Scheduling
  const scheduleInterview = (candidateId: string, jobId: string, datetime: string, type: string) => {
    const newInterview: Interview = {
      id: generateId(),
      candidateId,
      jobId,
      datetime,
      type,
      status: "Scheduled",
      notes: ""
    };
    
    setInterviews([newInterview, ...interviews]);
    updateCandidatePipeline(candidateId, "Interview");
  };

  const updateInterviewStatus = (interviewId: string, status: string, feedback?: string) => {
    setInterviews(interviews.map(i => 
      i.id === interviewId 
        ? { ...i, status, feedback: feedback || i.feedback }
        : i
    ));
  };

  // Analytics & Export Functions
  const getAnalytics = () => {
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter(j => j.status === "Active").length;
    const totalCandidates = candidates.length;
    const screenedCandidates = candidates.filter(c => c.pipeline === "Screened").length;
    const interviewsConducted = interviews.filter(i => i.status === "Completed").length;
    const hiredCandidates = candidates.filter(c => c.pipeline === "Hired").length;
    
    return {
      totalJobs, activeJobs, totalCandidates, screenedCandidates, 
      interviewsConducted, hiredCandidates
    };
  };

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Phone", "Job Applied", "Pipeline", "AI Score", "Experience"];
    const data = candidates.map(c => [
      c.name,
      c.email,
      c.phone,
      jobs.find(j => j.id === c.appliedFor)?.title || "N/A",
      c.pipeline,
      c.aiScore?.toString() || "N/A",
      c.experience
    ]);
    
    const csvContent = [headers, ...data].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hr-candidates-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Search and Filter
  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.pipeline.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [candidates, searchTerm]);

  const analytics = getAnalytics();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            🚀 AI-Powered HR System
          </h1>
          <p className="text-slate-300 mt-2">Complete Human Resource Management Solution</p>
        </header>

        {/* Navigation */}
        <nav className="mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "dashboard", label: "📊 Dashboard", icon: "📊" },
              { id: "jobs", label: "💼 Jobs", icon: "💼" },
              { id: "candidates", label: "👥 Candidates", icon: "👥" },
              { id: "interviews", label: "📅 Interviews", icon: "📅" },
              { id: "analytics", label: "📈 Analytics", icon: "📈" }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentView === item.id 
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg" 
                    : "bg-slate-800 hover:bg-slate-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Dashboard View */}
        {currentView === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Stats Cards */}
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-blue-400">Total Jobs</h3>
                <p className="text-3xl font-bold">{analytics.totalJobs}</p>
                <p className="text-sm text-slate-400">{analytics.activeJobs} active positions</p>
              </div>
              
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-green-400">Candidates</h3>
                <p className="text-3xl font-bold">{analytics.totalCandidates}</p>
                <p className="text-sm text-slate-400">{analytics.screenedCandidates} screened</p>
              </div>
              
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-purple-400">Success Rate</h3>
                <p className="text-3xl font-bold">{analytics.hiredCandidates}</p>
                <p className="text-sm text-slate-400">candidates hired</p>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h3 className="text-xl font-semibold mb-4">📋 Recent Activities</h3>
              <div className="space-y-3">
                {candidates.slice(0, 5).map(candidate => (
                  <div key={candidate.id} className="flex justify-between items-center p-3 bg-slate-700 rounded-lg">
                    <div>
                      <p className="font-medium">{candidate.name}</p>
                      <p className="text-sm text-slate-400">Pipeline: {candidate.pipeline}</p>
                    </div>
                    <span className="text-xs text-slate-500">{candidate.createdAt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Jobs Management */}
        {currentView === "jobs" && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold mb-4">💼 Job Management</h2>
              
              <form onSubmit={addJob} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <input
                  type="text"
                  placeholder="Job Title *"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                  required
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={jobForm.department}
                  onChange={(e) => setJobForm({...jobForm, department: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={jobForm.location}
                  onChange={(e) => setJobForm({...jobForm, location: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <select
                  value={jobForm.type}
                  onChange={(e) => setJobForm({...jobForm, type: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
                <input
                  type="text"
                  placeholder="Salary Range"
                  value={jobForm.salary}
                  onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <select
                  value={jobForm.status}
                  onChange={(e) => setJobForm({...jobForm, status: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Closed">Closed</option>
                </select>
                <textarea
                  placeholder="Job Description"
                  value={jobForm.description}
                  onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none md:col-span-2"
                  rows={3}
                />
                <input
                  type="text"
                  placeholder="Requirements (comma separated)"
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none md:col-span-2"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-200 md:col-span-2"
                >
                  ➕ Add Job Position
                </button>
              </form>
            </div>

            {/* Jobs List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {jobs.map(job => (
                <div key={job.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-blue-400">{job.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs ${
                      job.status === "Active" ? "bg-green-900 text-green-300" :
                      job.status === "Draft" ? "bg-yellow-900 text-yellow-300" :
                      "bg-red-900 text-red-300"
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <p className="text-slate-300 mb-2">{job.department} • {job.location}</p>
                  <p className="text-slate-400 text-sm mb-3">{job.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.requirements.slice(0, 3).map((req, index) => (
                      <span key={index} className="bg-slate-700 px-2 py-1 rounded text-xs">
                        {req}
                      </span>
                    ))}
                    {job.requirements.length > 3 && (
                      <span className="text-slate-500 text-xs">+{job.requirements.length - 3} more</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Created: {job.createdAt}</span>
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Candidates Management */}
        {currentView === "candidates" && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold mb-4">👥 Candidate Management</h2>
              
              {/* Add Candidate Form */}
              <form onSubmit={addCandidate} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={candidateForm.name}
                  onChange={(e) => setCandidateForm({...candidateForm, name: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={candidateForm.email}
                  onChange={(e) => setCandidateForm({...candidateForm, email: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={candidateForm.phone}
                  onChange={(e) => setCandidateForm({...candidateForm, phone: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <select
                  value={candidateForm.appliedFor}
                  onChange={(e) => setCandidateForm({...candidateForm, appliedFor: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                >
                  <option value="">Select Job Position</option>
                  {jobs.filter(j => j.status === "Active").map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Years of Experience"
                  value={candidateForm.experience}
                  onChange={(e) => setCandidateForm({...candidateForm, experience: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  placeholder="Skills (comma separated)"
                  value={candidateForm.skills}
                  onChange={(e) => setCandidateForm({...candidateForm, skills: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
                <textarea
                  placeholder="Resume/CV Text"
                  value={candidateForm.resumeText}
                  onChange={(e) => setCandidateForm({...candidateForm, resumeText: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none md:col-span-2"
                  rows={4}
                />
                <textarea
                  placeholder="Additional Notes"
                  value={candidateForm.notes}
                  onChange={(e) => setCandidateForm({...candidateForm, notes: e.target.value})}
                  className="bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none md:col-span-2"
                  rows={2}
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-green-500 to-blue-500 p-3 rounded-lg font-semibold hover:from-green-600 hover:to-blue-600 transition-all duration-200 md:col-span-2"
                >
                  ➕ Add Candidate
                </button>
              </form>

              {/* Search Bar */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="🔍 Search candidates by name, email, or pipeline status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Export Button */}
              <div className="mb-4">
                <button
                  onClick={exportToCSV}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
                >
                  📊 Export to CSV
                </button>
              </div>
            </div>

            {/* Candidates List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCandidates.map(candidate => (
                <div key={candidate.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-green-400">{candidate.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs ${
                      candidate.pipeline === "Applied" ? "bg-blue-900 text-blue-300" :
                      candidate.pipeline === "Screened" ? "bg-yellow-900 text-yellow-300" :
                      candidate.pipeline === "Interview" ? "bg-purple-900 text-purple-300" :
                      candidate.pipeline === "Hired" ? "bg-green-900 text-green-300" :
                      "bg-red-900 text-red-300"
                    }`}>
                      {candidate.pipeline}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-slate-300">📧 {candidate.email}</p>
                    <p className="text-sm text-slate-300">📱 {candidate.phone}</p>
                    <p className="text-sm text-slate-400">
                      💼 {jobs.find(j => j.id === candidate.appliedFor)?.title || "No job selected"}
                    </p>
                    <p className="text-sm text-slate-400">🎯 Experience: {candidate.experience}</p>
                    {candidate.aiScore && (
                      <p className="text-sm text-slate-300">
                        🤖 AI Score: <span className="font-semibold text-blue-400">{candidate.aiScore}%</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {candidate.skills.slice(0, 3).map((skill, index) => (
                      <span key={index} className="bg-slate-700 px-2 py-1 rounded text-xs">
                        {skill}
                      </span>
                    ))}
                    {candidate.skills.length > 3 && (
                      <span className="text-slate-500 text-xs">+{candidate.skills.length - 3} more</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => performAIScreening(candidate)}
                      className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                      disabled={!candidate.appliedFor}
                    >
                      🤖 AI Screen
                    </button>
                    <button
                      onClick={() => setSelectedCandidate(candidate)}
                      className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                    >
                      📅 Schedule
                    </button>
                    <select
                      value={candidate.pipeline}
                      onChange={(e) => updateCandidatePipeline(candidate.id, e.target.value)}
                      className="bg-slate-700 px-2 py-1 rounded text-xs border border-slate-600"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Screened">Screened</option>
                      <option value="Interview">Interview</option>
                      <option value="Hired">Hired</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <button
                      onClick={() => deleteCandidate(candidate.id)}
                      className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Schedule Interview Modal */}
            {selectedCandidate && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-md">
                  <h3 className="text-xl font-semibold mb-4">📅 Schedule Interview</h3>
                  <p className="text-slate-300 mb-4">Candidate: {selectedCandidate.name}</p>
                  
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const datetime = formData.get('datetime') as string;
                    const type = formData.get('type') as string;
                    
                    if (selectedCandidate.appliedFor) {
                      scheduleInterview(selectedCandidate.id, selectedCandidate.appliedFor, datetime, type);
                    }
                    setSelectedCandidate(null);
                  }} className="space-y-4">
                    <input
                      type="datetime-local"
                      name="datetime"
                      required
                      className="w-full bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                    />
                    <select
                      name="type"
                      required
                      className="w-full bg-slate-700 p-3 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
                    >
                      <option value="Phone">Phone Interview</option>
                      <option value="Video">Video Interview</option>
                      <option value="In-person">In-person Interview</option>
                    </select>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 p-3 rounded-lg font-semibold hover:from-green-600 hover:to-blue-600 transition-all duration-200"
                      >
                        Schedule
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedCandidate(null)}
                        className="flex-1 bg-slate-600 hover:bg-slate-700 p-3 rounded-lg font-semibold transition-colors duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Interviews Management */}
        {currentView === "interviews" && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold mb-4">📅 Interview Management</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {interviews.map(interview => {
                  const candidate = candidates.find(c => c.id === interview.candidateId);
                  const job = jobs.find(j => j.id === interview.jobId);
                  
                  return (
                    <div key={interview.id} className="bg-slate-700 p-6 rounded-xl border border-slate-600">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-purple-400">
                          {candidate?.name || "Unknown Candidate"}
                        </h3>
                        <span className={`px-2 py-1 rounded text-xs ${
                          interview.status === "Scheduled" ? "bg-blue-900 text-blue-300" :
                          interview.status === "Completed" ? "bg-green-900 text-green-300" :
                          "bg-red-900 text-red-300"
                        }`}>
                          {interview.status}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <p className="text-sm text-slate-300">💼 {job?.title || "Unknown Job"}</p>
                        <p className="text-sm text-slate-300">📅 {new Date(interview.datetime).toLocaleString()}</p>
                        <p className="text-sm text-slate-300">📞 {interview.type}</p>
                        {interview.feedback && (
                          <p className="text-sm text-slate-400">💬 {interview.feedback}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {interview.status === "Scheduled" && (
                          <>
                            <button
                              onClick={() => updateInterviewStatus(interview.id, "Completed")}
                              className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                            >
                              ✅ Complete
                            </button>
                            <button
                              onClick={() => updateInterviewStatus(interview.id, "Cancelled")}
                              className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                            >
                              ❌ Cancel
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => {
                            const feedback = prompt("Enter interview feedback:");
                            if (feedback) updateInterviewStatus(interview.id, interview.status, feedback);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          💬 Add Feedback
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {interviews.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-xl mb-2">📅 No interviews scheduled</p>
                  <p>Schedule interviews from the candidates section</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics View */}
        {currentView === "analytics" && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold mb-6">📈 HR Analytics Dashboard</h2>
              
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
                  <h3 className="text-sm font-medium opacity-90">Total Job Positions</h3>
                  <p className="text-3xl font-bold">{analytics.totalJobs}</p>
                  <p className="text-sm opacity-75">{analytics.activeJobs} currently active</p>
                </div>
                
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
                  <h3 className="text-sm font-medium opacity-90">Total Candidates</h3>
                  <p className="text-3xl font-bold">{analytics.totalCandidates}</p>
                  <p className="text-sm opacity-75">{analytics.screenedCandidates} AI screened</p>
                </div>
                
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-xl text-white">
                  <h3 className="text-sm font-medium opacity-90">Interviews Conducted</h3>
                  <p className="text-3xl font-bold">{analytics.interviewsConducted}</p>
                  <p className="text-sm opacity-75">across all positions</p>
                </div>
                
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-xl text-white">
                  <h3 className="text-sm font-medium opacity-90">Successful Hires</h3>
                  <p className="text-3xl font-bold">{analytics.hiredCandidates}</p>
                  <p className="text-sm opacity-75">
                    {analytics.totalCandidates > 0 
                      ? `${Math.round((analytics.hiredCandidates / analytics.totalCandidates) * 100)}% success rate`
                      : "0% success rate"
                    }
                  </p>
                </div>
              </div>

              {/* Pipeline Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-700 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold mb-4">👥 Candidate Pipeline</h3>
                  <div className="space-y-3">
                    {["Applied", "Screened", "Interview", "Hired", "Rejected"].map(stage => {
                      const count = candidates.filter(c => c.pipeline === stage).length;
                      const percentage = analytics.totalCandidates > 0 
                        ? Math.round((count / analytics.totalCandidates) * 100) 
                        : 0;
                      
                      return (
                        <div key={stage} className="flex justify-between items-center">
                          <span className="text-slate-300">{stage}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-slate-600 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" 
                                style={{width: `${percentage}%`}}
                              />
                            </div>
                            <span className="text-sm text-slate-400 w-12">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-700 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold mb-4">💼 Job Performance</h3>
                  <div className="space-y-3">
                    {jobs.slice(0, 5).map(job => {
                      const applicants = candidates.filter(c => c.appliedFor === job.id).length;
                      
                      return (
                        <div key={job.id} className="flex justify-between items-center">
                          <div>
                            <p className="text-slate-300 font-medium">{job.title}</p>
                            <p className="text-xs text-slate-500">{job.department}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-blue-400">{applicants}</p>
                            <p className="text-xs text-slate-500">applicants</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Recent Activity Timeline */}
              <div className="bg-slate-700 p-6 rounded-xl mt-6">
                <h3 className="text-lg font-semibold mb-4">⏰ Recent Activity Timeline</h3>
                <div className="space-y-4">
                  {candidates.slice(0, 8).map(candidate => (
                    <div key={candidate.id} className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        candidate.pipeline === "Hired" ? "bg-green-500" :
                        candidate.pipeline === "Interview" ? "bg-purple-500" :
                        candidate.pipeline === "Screened" ? "bg-blue-500" :
                        candidate.pipeline === "Rejected" ? "bg-red-500" :
                        "bg-slate-500"
                      }`} />
                      <div className="flex-1">
                        <p className="text-slate-300">{candidate.name} - {candidate.pipeline}</p>
                        <p className="text-xs text-slate-500">{candidate.createdAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
