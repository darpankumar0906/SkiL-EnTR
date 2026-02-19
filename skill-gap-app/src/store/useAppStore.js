import { create } from 'zustand';

export const useAppStore = create((set) => ({
  appStep: null,
  authContext: 'college', // 'college' | 'holder' | 'applicant'
  userType: null,
  companyPortal: null,
  currentUser: null,

  setAppStep: (step) => set({ appStep: step }),
  setAuthContext: (ctx) => set({ authContext: ctx }),
  setUserType: (type) => set({ userType: type }),
  setCompanyPortal: (portal) => set({ companyPortal: portal }),

  setCurrentUser: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),

  syllabusData: null, // { semesters, rawText } from parseSyllabus
  setSyllabusData: (data) => set({ syllabusData: data }),

  // Custom role from job description (Applicant Portal)
  customRole: null, // { id: 'custom', name, categories }
  setCustomRole: (role) => set({ customRole: role }),
  clearCustomRole: () => set({ customRole: null }),

  // Skill self-ratings (1-5 per category) pre-filled from resume/LinkedIn parse
  applicantSelfRatings: null, // { [category]: 1-5 }
  setApplicantSelfRatings: (ratings) => set({ applicantSelfRatings: ratings }),
  clearApplicantSelfRatings: () => set({ applicantSelfRatings: null }),

  // When true, back buttons in quiz flow return to Applicant Portal
  applicantAssessmentActive: false,
  setApplicantAssessmentActive: (active) => set({ applicantAssessmentActive: !!active }),
  exitApplicantAssessment: () =>
    set({ appStep: null, applicantAssessmentActive: false, customRole: null, holderAssessmentForApplicant: null, applicantSelfRatings: null }),

  // Holder assessment config when applicant takes assessment for a specific holder
  holderAssessmentForApplicant: null, // { holderId, holderName, config }
  setHolderAssessmentForApplicant: (v) => set({ holderAssessmentForApplicant: v }),
  clearHolderAssessmentForApplicant: () => set({ holderAssessmentForApplicant: null }),
}));
