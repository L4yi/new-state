import React, { useState, useRef, useEffect } from 'react';
import {
  User, Award, Phone, CreditCard, KeyRound, RefreshCw, Copy, Check,
  ArrowRight, ArrowLeft, UserPlus, Loader2, AlertCircle
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Bio-Data', fullTitle: 'Student Bio-Data & Identity', icon: User },
  { id: 2, title: 'Placement', fullTitle: 'Entrance & Class Placement', icon: Award },
  { id: 3, title: 'Guardian', fullTitle: 'Parent & Guardian Details', icon: Phone },
  { id: 4, title: 'Tuition & PIN', fullTitle: 'Tuition, Portal PIN & Review', icon: CreditCard },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = (hasError) =>
  `w-full h-11 px-3.5 rounded-xl border text-[14px] text-[#18221D] placeholder:text-[#8A9791] focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? 'border-red-400 bg-red-50/40 focus:bg-white focus:border-red-500 focus:ring-red-500/15'
      : 'border-[#D4DDD8] bg-[#F8FAF9] focus:bg-white focus:border-[#06452C] focus:ring-[#06452C]/15'
  }`;

export default function StudentEnrollmentWizard({
  studentForm,
  setStudentForm,
  selectedApplicationForReview,
  nigerianStates,
  generateRandomPin,
  handleCopyPin,
  copiedPin,
  isEnrollingStudent,
  onSubmit,
  onClearForm,
}) {
  const [step, setStep] = useState(1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(selectedApplicationForReview ? 4 : 1);
  const [errors, setErrors] = useState({});
  const containerRef = useRef(null);

  // When switching between pre-filled application review and blank enrollment, reset cleanly to step 1
  useEffect(() => {
    setStep(1);
    setErrors({});
    setMaxUnlockedStep(selectedApplicationForReview ? 4 : 1);
  }, [selectedApplicationForReview?.applicationId, selectedApplicationForReview?.id]);

  const updateField = (key, value) => {
    setStudentForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validateStep = (targetStep) => {
    const nextErrors = {};

    if (targetStep === 1) {
      if (!String(studentForm.surname || '').trim()) {
        nextErrors.surname = 'Surname is required.';
      }
      if (!String(studentForm.firstName || '').trim()) {
        nextErrors.firstName = 'First name is required.';
      }
      if (!String(studentForm.dob || '').trim()) {
        nextErrors.dob = 'Date of birth is required.';
      }
    }

    if (targetStep === 2) {
      if (!String(studentForm.entranceExamScore || '').trim()) {
        nextErrors.entranceExamScore = 'Entrance screening score is required.';
      }
    }

    if (targetStep === 3) {
      if (!String(studentForm.guardianName || '').trim()) {
        nextErrors.guardianName = 'Primary guardian name is required.';
      }
      if (!String(studentForm.guardianPhone || '').trim()) {
        nextErrors.guardianPhone = 'Primary phone number is required.';
      }
      if (!String(studentForm.guardianAddress || '').trim()) {
        nextErrors.guardianAddress = 'Residential address is required.';
      }
      const gEmail = String(studentForm.guardianEmail || '').trim();
      if (gEmail && !EMAIL_REGEX.test(gEmail)) {
        nextErrors.guardianEmail = 'Enter a valid email address.';
      }
    }

    if (targetStep === 4) {
      const pin = String(studentForm.portalPin || '').trim();
      if (!pin) {
        nextErrors.portalPin = 'Portal PIN is required.';
      } else if (pin.length < 4) {
        nextErrors.portalPin = 'Portal PIN must be at least 4 characters.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const scrollToTop = () => {
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    const next = Math.min(4, step + 1);
    setStep(next);
    setMaxUnlockedStep((prev) => Math.max(prev, next));
    scrollToTop();
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(1, prev - 1));
    scrollToTop();
  };

  const handleJumpStep = (targetId) => {
    if (targetId === step) return;
    if (targetId < step || targetId <= maxUnlockedStep) {
      if (targetId > step && !validateStep(step)) return;
      setErrors({});
      setStep(targetId);
      scrollToTop();
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }
    if (!validateStep(4)) return;
    onSubmit(e);
  };

  const handleResetWizard = () => {
    onClearForm();
    setStep(1);
    setMaxUnlockedStep(1);
    setErrors({});
  };

  const activeStepMeta = STEPS[step - 1];
  const progressPercent = (step / STEPS.length) * 100;
  const fullNamePreview = `${(studentForm.surname || '').toUpperCase()} ${studentForm.firstName || ''} ${studentForm.middleName || ''}`.trim() || 'Not entered yet';
  const tuitionPreview = studentForm.entryClass?.startsWith('JSS') ? '₦95,000 / Term' : '₦125,000 / Term';

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header & Applicant Prefill Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EDF1EF]">
        <div>
          <h3 className="text-[18px] sm:text-[20px] font-bold text-[#18221D]">
            {selectedApplicationForReview
              ? `Enroll Applicant: ${selectedApplicationForReview.studentName}`
              : 'New Student Enrollment'}
          </h3>
          <p className="text-[13px] text-[#5C6963] mt-0.5">
            {selectedApplicationForReview
              ? 'Pre-filled from online application. Review each step and confirm class placement.'
              : 'Complete each section step by step to register the student and issue their admission slip.'}
          </p>
        </div>
        <span className="text-[12px] font-bold text-[#06452C] bg-[#EAF5EF] px-3 py-1 rounded-lg self-start sm:self-center whitespace-nowrap tabular-nums">
          Step {step} of {STEPS.length}
        </span>
      </div>

      {/* Responsive Stepper: Mobile Progress Bar (< sm) */}
      <div className="sm:hidden space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-bold text-[#18221D]">{activeStepMeta.fullTitle}</span>
          <span className="text-[#5C6963] tabular-nums">{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#E8EEEB] overflow-hidden">
          <div
            className="h-full bg-[#06452C] rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Responsive Stepper: Desktop Horizontal Stepper (sm+) */}
      <div className="hidden sm:grid sm:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const isActive = step === s.id;
          const isCompleted = step > s.id;
          const isClickable = s.id <= maxUnlockedStep || s.id < step;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleJumpStep(s.id)}
              disabled={!isClickable && !isActive}
              className={`p-3 rounded-xl border text-left transition-colors flex items-center gap-2.5 ${
                isActive
                  ? 'border-[#06452C] bg-[#EAF5EF]/60 cursor-default'
                  : isCompleted
                  ? 'border-[#C6E3D3] bg-white hover:bg-[#F8FAF9] cursor-pointer'
                  : isClickable
                  ? 'border-[#E4EAE7] bg-white hover:bg-[#F8FAF9] cursor-pointer'
                  : 'border-[#EDF1EF] bg-[#F8FAF9] opacity-60 cursor-not-allowed'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg text-[12px] font-bold flex items-center justify-center flex-shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-[#06452C] text-white'
                    : isCompleted
                    ? 'bg-[#0B5D3B] text-white'
                    : 'bg-[#E8EEEB] text-[#5C6963]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.id}
              </span>
              <div className="min-w-0">
                <div className={`text-[13px] truncate ${isActive || isCompleted ? 'font-bold text-[#18221D]' : 'text-[#5C6963]'}`}>
                  {s.title}
                </div>
                <div className="text-[11px] text-[#6E7C76] truncate">
                  {isCompleted ? 'Completed' : isActive ? 'In progress' : 'Upcoming'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step Content Form */}
      <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
        {/* ==================== STEP 1: BIO-DATA & IDENTITY ==================== */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Surname (Last Name) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. ADELEKE"
                  value={studentForm.surname}
                  onChange={(e) => updateField('surname', e.target.value)}
                  className={`${inputClass(Boolean(errors.surname))} uppercase font-bold`}
                />
                {errors.surname && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.surname}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  First Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oluwaseun"
                  value={studentForm.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className={inputClass(Boolean(errors.firstName))}
                />
                {errors.firstName && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.firstName}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Middle Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Babatunde"
                  value={studentForm.middleName}
                  onChange={(e) => updateField('middleName', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Gender *</label>
                <select
                  value={studentForm.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Date of Birth *</label>
                <input
                  type="date"
                  value={studentForm.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className={inputClass(Boolean(errors.dob))}
                />
                {errors.dob && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.dob}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">NIN / LASRRA No.</label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={studentForm.ninOrLasrra}
                  onChange={(e) => updateField('ninOrLasrra', e.target.value)}
                  className={inputClass(false)}
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Nationality</label>
                <input
                  type="text"
                  value={studentForm.nationality}
                  onChange={(e) => updateField('nationality', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">State of Origin</label>
                <select
                  value={studentForm.stateOfOrigin}
                  onChange={(e) => updateField('stateOfOrigin', e.target.value)}
                  className={inputClass(false)}
                >
                  {nigerianStates.map((st) => (
                    <option key={st} value={st}>{st} State</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">LGA</label>
                <input
                  type="text"
                  placeholder="e.g. Mushin"
                  value={studentForm.lga}
                  onChange={(e) => updateField('lga', e.target.value)}
                  className={inputClass(false)}
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Blood Group</label>
                <select
                  value={studentForm.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                  className={inputClass(false)}
                >
                  {['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Genotype</label>
                <select
                  value={studentForm.genotype}
                  onChange={(e) => updateField('genotype', e.target.value)}
                  className={inputClass(false)}
                >
                  {['AA', 'AS', 'SS', 'AC'].map((gt) => (
                    <option key={gt} value={gt}>{gt}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Religion / Faith</label>
                <select
                  value={studentForm.religion}
                  onChange={(e) => updateField('religion', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Christianity">Christianity</option>
                  <option value="Islam">Islam</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Medical Conditions / Allergies</label>
                <input
                  type="text"
                  placeholder="e.g. None, Asthma"
                  value={studentForm.medicalConditions}
                  onChange={(e) => updateField('medicalConditions', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 2: ENTRANCE & CLASS PLACEMENT ==================== */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Entrance Screening Score (%) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 84%"
                  value={studentForm.entranceExamScore}
                  onChange={(e) => updateField('entranceExamScore', e.target.value)}
                  className={`${inputClass(Boolean(errors.entranceExamScore))} font-bold text-[#06452C]`}
                />
                {errors.entranceExamScore && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.entranceExamScore}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Previous School Attended
                </label>
                <input
                  type="text"
                  placeholder="e.g. Crown Model Primary School"
                  value={studentForm.previousSchool}
                  onChange={(e) => updateField('previousSchool', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Prior Class Passed</label>
                <select
                  value={studentForm.priorClass}
                  onChange={(e) => updateField('priorClass', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Primary 6">Primary 6</option>
                  <option value="Primary 5">Primary 5</option>
                  <option value="Primary 4">Primary 4</option>
                  <option value="JSS 1">JSS 1</option>
                  <option value="JSS 2">JSS 2</option>
                  <option value="JSS 3">JSS 3</option>
                  <option value="SSS 1">SSS 1</option>
                  <option value="SSS 2">SSS 2</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Entry Class *</label>
                <select
                  value={studentForm.entryClass}
                  onChange={(e) => {
                    const val = e.target.value;
                    const track = val.includes('Science')
                      ? 'Science & Technology'
                      : val.includes('Commercial')
                      ? 'Business & Commercial'
                      : val.includes('Arts')
                      ? 'Arts & Humanities'
                      : 'Junior Secondary Foundation';
                    setStudentForm((prev) => ({ ...prev, entryClass: val, academicTrack: track }));
                  }}
                  className={`${inputClass(false)} font-bold`}
                >
                  <option value="JSS 1">JSS 1 (Junior Secondary)</option>
                  <option value="JSS 2">JSS 2 (Junior Secondary)</option>
                  <option value="JSS 3">JSS 3 (Junior Secondary)</option>
                  <option value="SSS 1 (Science)">SSS 1 (Science Track)</option>
                  <option value="SSS 1 (Arts)">SSS 1 (Arts Track)</option>
                  <option value="SSS 1 (Commercial)">SSS 1 (Commercial Track)</option>
                  <option value="SSS 2 (Science)">SSS 2 (Science Track)</option>
                  <option value="SSS 2 (Commercial)">SSS 2 (Commercial Track)</option>
                  <option value="SSS 3 (Science)">SSS 3 (Science · WAEC Prep)</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Class Arm *</label>
                <select
                  value={studentForm.classArm}
                  onChange={(e) => updateField('classArm', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Arm A">Arm A</option>
                  <option value="Arm B">Arm B</option>
                  <option value="Arm C">Arm C</option>
                  <option value="Arm D">Arm D</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">House Allocation</label>
                <select
                  value={studentForm.house}
                  onChange={(e) => updateField('house', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Red House (Tiger)">Red House (Tiger)</option>
                  <option value="Blue House (Eagle)">Blue House (Eagle)</option>
                  <option value="Yellow House (Falcon)">Yellow House (Falcon)</option>
                  <option value="Green House (Palm)">Green House (Palm)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Academic Track Stream</label>
                <input
                  type="text"
                  readOnly
                  value={studentForm.academicTrack}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E4EAE7] text-[14px] bg-[#F2F6F4] text-[#5C6963] font-bold"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Attendance Mode</label>
                <input
                  type="text"
                  readOnly
                  value="Day Student Only (Comprehensive)"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#C6E3D3] text-[14px] bg-[#EAF5EF] text-[#06452C] font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 3: PARENT & GUARDIAN ==================== */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Primary Guardian Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chief Babatunde Adeleke"
                  value={studentForm.guardianName}
                  onChange={(e) => updateField('guardianName', e.target.value)}
                  className={inputClass(Boolean(errors.guardianName))}
                />
                {errors.guardianName && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.guardianName}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Relationship</label>
                <select
                  value={studentForm.guardianRelationship}
                  onChange={(e) => updateField('guardianRelationship', e.target.value)}
                  className={inputClass(false)}
                >
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Uncle / Aunt">Uncle / Aunt</option>
                  <option value="Sponsor / Corporate">Sponsor / Corporate</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Primary Phone (WhatsApp) *
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 0803 123 4567"
                  value={studentForm.guardianPhone}
                  onChange={(e) => updateField('guardianPhone', e.target.value)}
                  className={inputClass(Boolean(errors.guardianPhone))}
                />
                {errors.guardianPhone && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.guardianPhone}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Father's Occupation</label>
                <input
                  type="text"
                  placeholder="e.g. Engineer"
                  value={studentForm.fatherOccupation}
                  onChange={(e) => updateField('fatherOccupation', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Mother's Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Mrs. Folashade Adeleke"
                  value={studentForm.motherName}
                  onChange={(e) => updateField('motherName', e.target.value)}
                  className={inputClass(false)}
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Mother's Occupation</label>
                <input
                  type="text"
                  placeholder="e.g. Business Executive"
                  value={studentForm.motherOccupation}
                  onChange={(e) => updateField('motherOccupation', e.target.value)}
                  className={inputClass(false)}
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Mother's Direct Phone</label>
                <input
                  type="tel"
                  placeholder="e.g. 0802 987 6543"
                  value={studentForm.motherPhone}
                  onChange={(e) => updateField('motherPhone', e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Guardian Email</label>
                <input
                  type="email"
                  placeholder="e.g. parent@gmail.com"
                  value={studentForm.guardianEmail}
                  onChange={(e) => updateField('guardianEmail', e.target.value)}
                  className={inputClass(Boolean(errors.guardianEmail))}
                />
                {errors.guardianEmail && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.guardianEmail}</span>
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">
                  Residential Address in Lagos *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 36 Palm Avenue, Mushin, Lagos State"
                  value={studentForm.guardianAddress}
                  onChange={(e) => updateField('guardianAddress', e.target.value)}
                  className={inputClass(Boolean(errors.guardianAddress))}
                />
                {errors.guardianAddress && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.guardianAddress}</span>
                  </p>
                )}
              </div>
            </div>

            <label
              htmlFor="whatsappAlerts"
              className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#E4EAE7] flex items-center gap-3 cursor-pointer"
            >
              <input
                type="checkbox"
                id="whatsappAlerts"
                checked={studentForm.whatsappAlertsEnabled}
                onChange={(e) => updateField('whatsappAlertsEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#06452C] rounded flex-shrink-0"
              />
              <span className="text-[13px] text-[#18221D]">
                Enable automated WhatsApp SMS fee receipts, attendance, and report alerts for this guardian.
              </span>
            </label>
          </div>
        )}

        {/* ==================== STEP 4: TUITION, PIN & REVIEW SUMMARY ==================== */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Term Tuition Rate</label>
                <input
                  type="text"
                  readOnly
                  value={tuitionPreview}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#C6E3D3] text-[14px] bg-[#EAF5EF] text-[#06452C] font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#18221D] mb-1.5">Initial Payment Status</label>
                <select
                  value={studentForm.feeStatus}
                  onChange={(e) => updateField('feeStatus', e.target.value)}
                  className={`${inputClass(false)} font-bold`}
                >
                  <option value="Unpaid">Unpaid (Awaiting Transfer)</option>
                  <option value="Pending">Pending Bursar Verification</option>
                  <option value="Approved">Fully Paid & Approved</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-bold text-[#18221D] flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#06452C]" />
                    <span>Student Portal PIN *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => updateField('portalPin', generateRandomPin())}
                    className="text-[12px] text-[#06452C] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Re-roll</span>
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={studentForm.portalPin}
                    onChange={(e) => updateField('portalPin', e.target.value.toUpperCase())}
                    className={`${inputClass(Boolean(errors.portalPin))} font-bold tracking-widest uppercase text-[#06452C]`}
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyPin(studentForm.portalPin)}
                    className="h-11 px-3.5 rounded-xl bg-[#F2F6F4] hover:bg-[#E4EAE7] text-[#18221D] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                    title="Copy PIN"
                  >
                    {copiedPin ? <Check className="w-4 h-4 text-[#0B5D3B]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                {errors.portalPin && (
                  <p className="mt-1 text-[12px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.portalPin}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Enrollment Review Summary Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAF9] border border-[#E4EAE7] space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E8EEEB] pb-2.5">
                <h4 className="text-[14px] font-bold text-[#18221D]">Enrollment Summary</h4>
                <span className="text-[12px] text-[#5C6963]">Verify details before issuing slip</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                <div className="p-3 rounded-xl bg-white border border-[#E8EEEB] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-[#5C6963]">Student</span>
                    <button
                      type="button"
                      onClick={() => handleJumpStep(1)}
                      className="text-[12px] font-bold text-[#06452C] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="font-bold text-[#18221D] truncate">{fullNamePreview}</div>
                  <div className="text-[12px] text-[#5C6963] tabular-nums">
                    {studentForm.gender} · DOB {studentForm.dob || '—'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#E8EEEB] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-[#5C6963]">Class Placement</span>
                    <button
                      type="button"
                      onClick={() => handleJumpStep(2)}
                      className="text-[12px] font-bold text-[#06452C] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="font-bold text-[#06452C]">
                    {studentForm.entryClass} · {studentForm.classArm}
                  </div>
                  <div className="text-[12px] text-[#5C6963] truncate">
                    {studentForm.house} · Score {studentForm.entranceExamScore || '—'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#E8EEEB] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-[#5C6963]">Guardian</span>
                    <button
                      type="button"
                      onClick={() => handleJumpStep(3)}
                      className="text-[12px] font-bold text-[#06452C] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="font-bold text-[#18221D] truncate">
                    {studentForm.guardianName || 'Not entered'}
                  </div>
                  <div className="text-[12px] text-[#5C6963] tabular-nums truncate">
                    {studentForm.guardianPhone || '—'} · {studentForm.guardianRelationship}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="pt-4 border-t border-[#EDF1EF] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {step === 1 ? (
            <button
              type="button"
              onClick={handleResetWizard}
              className="h-11 px-5 rounded-xl border border-[#D4DDD8] text-[#45534D] text-[13px] font-bold hover:bg-[#F2F6F4] transition-colors cursor-pointer"
            >
              Clear Form
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBack}
              className="h-11 px-5 rounded-xl border border-[#D4DDD8] text-[#18221D] text-[13px] font-bold hover:bg-[#F2F6F4] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to {STEPS[step - 2].title}</span>
            </button>
          )}

          {step < 4 ? (
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#06452C] hover:bg-[#0B5D3B] text-white text-[13px] font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue to {STEPS[step].title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isEnrollingStudent}
              className="h-11 px-6 rounded-xl bg-[#06452C] hover:bg-[#0B5D3B] text-white text-[13px] font-bold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
            >
              {isEnrollingStudent ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enrolling Student...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Enroll Student & Issue Slip</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
