import React, { useEffect, useState } from "react";
import "./App.css";
const LS = {
  COURSE_TYPES: "srs_course_types_v1",
  COURSES: "srs_courses_v1",
  OFFERINGS: "srs_offerings_v1",
  REGISTRATIONS: "srs_registrations_v1",
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function useLocal(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

function ConfirmModal({ open, title, message, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3 className="modal-title">{title}</h3>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-light" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [courseTypes, setCourseTypes] = useLocal(LS.COURSE_TYPES, [
    { id: "ct1", name: "Individual" },
    { id: "ct2", name: "Group" },
    { id: "ct3", name: "Special" },
  ]);
  const [courses, setCourses] = useLocal(LS.COURSES, [
    { id: "c1", name: "Hindi" },
    { id: "c2", name: "English" },
    { id: "c3", name: "Urdu" },
  ]);
  const [offerings, setOfferings] = useLocal(LS.OFFERINGS, [
    { id: "o1", courseId: "c2", courseTypeId: "ct1" }, 
    { id: "o2", courseId: "c1", courseTypeId: "ct2" }, 
  ]);
  const [registrations, setRegistrations] = useLocal(LS.REGISTRATIONS, []); 
  const [ctName, setCtName] = useState("");
  const [ctEditId, setCtEditId] = useState(null);
  const [ctError, setCtError] = useState("");

  // Courses
  const [courseName, setCourseName] = useState("");
  const [courseEditId, setCourseEditId] = useState(null);
  const [courseError, setCourseError] = useState("");

  // Offerings
  const [offerCourseTypeId, setOfferCourseTypeId] = useState("");
  const [offerCourseId, setOfferCourseId] = useState("");
  const [offerEditId, setOfferEditId] = useState(null);
  const [offerError, setOfferError] = useState("");

  // Registrations
  const [studentName, setStudentName] = useState("");
  const [studentContact, setStudentContact] = useState("");
  const [studentOfferId, setStudentOfferId] = useState("");
  const [regError, setRegError] = useState("");

  // Filter
  const [filterCourseTypeId, setFilterCourseTypeId] = useState("");

  // Modal
  const [confirm, setConfirm] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // ----- Helpers -----
  const resetCtForm = () => {
    setCtName("");
    setCtEditId(null);
    setCtError("");
  };

  const resetCourseForm = () => {
    setCourseName("");
    setCourseEditId(null);
    setCourseError("");
  };

  const resetOfferForm = () => {
    setOfferCourseTypeId("");
    setOfferCourseId("");
    setOfferEditId(null);
    setOfferError("");
  };

  // ----- Course Types CRUD -----
  function saveCourseType(e) {
    e?.preventDefault();
    const name = ctName.trim();
    if (!name) return setCtError("Course type name is required.");
    if (courseTypes.some((t) => t.name.toLowerCase() === name.toLowerCase() && t.id !== ctEditId))
      return setCtError("Course type already exists.");
    if (ctEditId) {
      setCourseTypes((prev) => prev.map((t) => (t.id === ctEditId ? { ...t, name } : t)));
    } else {
      setCourseTypes((prev) => [...prev, { id: uid(), name }]);
    }
    resetCtForm();
  }

  function startEditCourseType(id) {
    const t = courseTypes.find((x) => x.id === id);
    if (!t) return;
    setCtEditId(id);
    setCtName(t.name);
    setCtError("");
  }

  function removeCourseType(id) {
    if (offerings.some((o) => o.courseTypeId === id)) {
      setConfirm({
        open: true,
        title: "Delete Course Type",
        message:
          "This course type is used by some offerings. Deleting it will also delete those offerings and their registrations. Continue?",
        onConfirm: () => {
          const removedOfferingIds = offerings.filter((o) => o.courseTypeId === id).map((o) => o.id);
          setOfferings((prev) => prev.filter((o) => o.courseTypeId !== id));
          setRegistrations((prev) => prev.filter((r) => !removedOfferingIds.includes(r.offeringId)));
          setCourseTypes((prev) => prev.filter((t) => t.id !== id));
          setConfirm({ open: false, title: "", message: "", onConfirm: () => {} });
        },
      });
      return;
    }
    setCourseTypes((prev) => prev.filter((t) => t.id !== id));
  }
  function saveCourse(e) {
    e?.preventDefault();
    const name = courseName.trim();
    if (!name) return setCourseError("Course name is required.");
    if (courses.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== courseEditId))
      return setCourseError("Course already exists.");
    if (courseEditId) {
      setCourses((prev) => prev.map((c) => (c.id === courseEditId ? { ...c, name } : c)));
    } else {
      setCourses((prev) => [...prev, { id: uid(), name }]);
    }
    resetCourseForm();
  }

  function startEditCourse(id) {
    const c = courses.find((x) => x.id === id);
    if (!c) return;
    setCourseEditId(id);
    setCourseName(c.name);
    setCourseError("");
  }

  function removeCourse(id) {
    // Prevent deletion if used by offerings
    if (offerings.some((o) => o.courseId === id)) {
      setConfirm({
        open: true,
        title: "Delete Course",
        message:
          "This course is used by some offerings. Deleting it will remove those offerings and their registrations. Continue?",
        onConfirm: () => {
          const removedOfferingIds = offerings.filter((o) => o.courseId === id).map((o) => o.id);
          setOfferings((prev) => prev.filter((o) => o.courseId !== id));
          setRegistrations((prev) => prev.filter((r) => !removedOfferingIds.includes(r.offeringId)));
          setCourses((prev) => prev.filter((c) => c.id !== id));
          setConfirm({ open: false, title: "", message: "", onConfirm: () => {} });
        },
      });
      return;
    }
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }

  // ----- Offerings CRUD -----
  function saveOffering(e) {
    e?.preventDefault();
    if (!offerCourseTypeId || !offerCourseId) return setOfferError("Select both course type and course.");
    // prevent duplicate pairing
    if (offerings.some((o) => o.courseTypeId === offerCourseTypeId && o.courseId === offerCourseId && o.id !== offerEditId))
      return setOfferError("This offering already exists.");
    if (offerEditId) {
      setOfferings((prev) => prev.map((o) => (o.id === offerEditId ? { ...o, courseTypeId: offerCourseTypeId, courseId: offerCourseId } : o)));
    } else {
      setOfferings((prev) => [...prev, { id: uid(), courseTypeId: offerCourseTypeId, courseId: offerCourseId }]);
    }
    resetOfferForm();
  }

  function startEditOffering(id) {
    const o = offerings.find((x) => x.id === id);
    if (!o) return;
    setOfferEditId(id);
    setOfferCourseTypeId(o.courseTypeId);
    setOfferCourseId(o.courseId);
    setOfferError("");
  }

  function removeOffering(id) {
    setConfirm({
      open: true,
      title: "Delete Offering",
      message: "Delete this offering and all student registrations for it?",
      onConfirm: () => {
        setOfferings((prev) => prev.filter((o) => o.id !== id));
        setRegistrations((prev) => prev.filter((r) => r.offeringId !== id));
        setConfirm({ open: false, title: "", message: "", onConfirm: () => {} });
      },
    });
  }

  // ----- Registrations -----
  function registerStudent(e) {
    e?.preventDefault();
    const name = studentName.trim();
    if (!name) return setRegError("Student name is required.");
    if (!studentOfferId) return setRegError("Choose an offering to register.");
    if (registrations.some((r) => r.offeringId === studentOfferId && r.name.toLowerCase() === name.toLowerCase()))
      return setRegError("This student is already registered for this offering.");
    setRegistrations((prev) => [...prev, { id: uid(), offeringId: studentOfferId, name, contact: studentContact }]);
    setStudentName("");
    setStudentContact("");
    setRegError("");
  }

  function unregisterStudent(id) {
    setConfirm({
      open: true,
      title: "Remove Registration",
      message: "Remove this student's registration?",
      onConfirm: () => {
        setRegistrations((prev) => prev.filter((r) => r.id !== id));
        setConfirm({ open: false, title: "", message: "", onConfirm: () => {} });
      },
    });
  }
  const offeringsFiltered = filterCourseTypeId ? offerings.filter((o) => o.courseTypeId === filterCourseTypeId) : offerings;
  const labelForOffering = (o) => {
    const ct = courseTypes.find((x) => x.id === o.courseTypeId);
    const c = courses.find((x) => x.id === o.courseId);
    return `${ct ? ct.name : "?"} — ${c ? c.name : "?"}`;
  };
  const regsForOffering = (offId) => registrations.filter((r) => r.offeringId === offId);
  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-header-inner">
          <h1>Student Registration System</h1>
          <p className="muted">Manage course types, courses, offerings and student registrations — responsive</p>
        </div>
      </header>

      <main className="container">
        <div className="grid">
          {/* Left column: Course types & courses */}
          <div className="col left">
            <section className="card">
              <h2>Course Types</h2>
              <form onSubmit={saveCourseType} className="form-row">
                <select
                value={ctName}
                onChange={(e) => setCtName(e.target.value)}
                className="select"
              >
                <option value="">Select course type</option>
                <option value="Individual">Individual</option>
                <option value="Group">Group</option>
                <option value="Special">Special</option>
              </select>
                <div className="actions">
                  <button type="submit" className="btn">
                    {ctEditId ? "Update" : "Create"}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={resetCtForm}>
                    Reset
                  </button>
                </div>
              </form>
              {ctError && <div className="error">{ctError}</div>}

              <ul className="list">
                {courseTypes.map((t) => (
                  <li key={t.id} className="list-row">
                    <div>{t.name}</div>
                    <div className="row-actions">
                      <button className="btn-sm" onClick={() => startEditCourseType(t.id)}>Edit</button>
                      <button className="btn-sm btn-danger" onClick={() => removeCourseType(t.id)}>Delete</button>
                    </div>
                  </li>
                ))}
                {courseTypes.length === 0 && <div className="muted">No course types yet.</div>}
              </ul>
            </section>

            <section className="card">
              <h2>Courses</h2>
              <form onSubmit={saveCourse} className="form-row">
                <select
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="select"
              >
                <option value="">Select course</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
              </select>
                <div className="actions">
                  <button type="submit" className="btn btn-green">
                    {courseEditId ? "Update" : "Create"}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={resetCourseForm}>
                    Reset
                  </button>
                </div>
              </form>
              {courseError && <div className="error">{courseError}</div>}

              <ul className="list">
                {courses.map((c) => (
                  <li key={c.id} className="list-row">
                    <div>{c.name}</div>
                    <div className="row-actions">
                      <button className="btn-sm" onClick={() => startEditCourse(c.id)}>Edit</button>
                      <button className="btn-sm btn-danger" onClick={() => removeCourse(c.id)}>Delete</button>
                    </div>
                  </li>
                ))}
                {courses.length === 0 && <div className="muted">No courses yet.</div>}
              </ul>
            </section>
          </div>

          {/* Right column: Offerings & registrations */}
          <div className="col right">
            <section className="card">
              <h2>Course Offerings</h2>

              <form onSubmit={saveOffering} className="form-grid">
                <select value={offerCourseTypeId} onChange={(e) => setOfferCourseTypeId(e.target.value)} className="select">
                  <option value="">Select course type</option>
                  {courseTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>

                <select value={offerCourseId} onChange={(e) => setOfferCourseId(e.target.value)} className="select">
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>

                <div className="actions">
                  <button type="submit" className="btn btn-yellow">{offerEditId ? "Update" : "Create"}</button>
                  <button type="button" className="btn btn-ghost" onClick={resetOfferForm}>Reset</button>
                </div>
              </form>
              {offerError && <div className="error">{offerError}</div>}

              <div className="filter-row">
                <label className="muted">Filter by course type:</label>
                <select value={filterCourseTypeId} onChange={(e) => setFilterCourseTypeId(e.target.value)} className="select-sm">
                  <option value="">All</option>
                  {courseTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div className="offerings">
                {offeringsFiltered.length === 0 && <div className="muted">No offerings found.</div>}
                {offeringsFiltered.map((o) => (
                  <div key={o.id} className="offering-row">
                    <div>
                      <div className="offer-title">{labelForOffering(o)}</div>
                      <div className="muted small">ID: {o.id}</div>
                    </div>
                    <div className="row-actions">
                      <button className="btn-sm" onClick={() => startEditOffering(o.id)}>Edit</button>
                      <button className="btn-sm btn-danger" onClick={() => removeOffering(o.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h2>Student Registrations</h2>

              <form onSubmit={registerStudent} className="form-grid">
                <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Student name" className="input" />
                <input value={studentContact} onChange={(e) => setStudentContact(e.target.value)} placeholder="Contact (optional)" className="input" />
                <select value={studentOfferId} onChange={(e) => setStudentOfferId(e.target.value)} className="select">
                  <option value="">Select offering to register</option>
                  {offerings.map((o) => <option key={o.id} value={o.id}>{labelForOffering(o)}</option>)}
                </select>
                <div className="actions">
                  <button type="submit" className="btn btn-indigo">Register</button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setStudentName(""); setStudentContact(""); setStudentOfferId(""); setRegError(""); }}>
                    Reset
                  </button>
                </div>
              </form>
              {regError && <div className="error">{regError}</div>}

              <div className="registrations-list">
                {offerings.length === 0 && <div className="muted">Create offerings to see registrations here.</div>}
                {offerings.map((o) => (
                  <div key={o.id} className="reg-card">
                    <div className="reg-header">
                      <div>
                        <div className="offer-title">{labelForOffering(o)}</div>
                        <div className="muted small">Registrations: {regsForOffering(o.id).length}</div>
                      </div>
                      <div className="muted small">Offering ID: {o.id}</div>
                    </div>

                    <div className="reg-body">
                      {regsForOffering(o.id).length === 0 ? (
                        <div className="muted">No registrations.</div>
                      ) : (
                        regsForOffering(o.id).map((r) => (
                          <div key={r.id} className="reg-row">
                            <div>
                              <div className="reg-name">{r.name}</div>
                              {r.contact && <div className="muted small">{r.contact}</div>}
                            </div>
                            <div>
                              <button className="btn-sm btn-danger" onClick={() => unregisterStudent(r.id)}>Remove</button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <ConfirmModal
        open={confirm.open}
        title={confirm.title}
        message={confirm.message}
        onCancel={() => setConfirm({ ...confirm, open: false })}
        onConfirm={() => confirm.onConfirm()}
      />

      <footer className="footer">
        <small>Data persists in your browser (localStorage). Responsive layout included.</small>
      </footer>
    </div>
  );
}
