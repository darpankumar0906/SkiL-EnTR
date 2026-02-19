import { useQuizStore } from './store/useQuizStore'
import { useAppStore } from './store/useAppStore'
import LandingPage from './components/LandingPage'
import CompanyPortal from './components/CompanyPortal'
import CompanyOwnerPortal from './components/CompanyOwnerPortal'
import CompanyApplicantPortal from './components/CompanyApplicantPortal'
import Home from './components/Home'
import AdaptiveQuiz from './components/AdaptiveQuiz'
import Results from './components/Results'
import Roadmap from './components/Roadmap'
import Videos from './components/Videos'
import PostVideoQuiz from './components/PostVideoQuiz'
import PostVideoResults from './components/PostVideoResults'
import Certificate from './components/Certificate'
import Auth from './components/Auth'
import SyllabusUpload from './components/SyllabusUpload'
import SyllabusRoadmap from './components/SyllabusRoadmap'
import DailyAssessment from './components/DailyAssessment'
import DailyResults from './components/DailyResults'
import DailyRankings from './components/DailyRankings'
import ApplicantAssessmentFlow from './components/ApplicantAssessmentFlow'
import HolderScheduleInterviews from './components/HolderScheduleInterviews'
import HolderApplicantProfiles from './components/HolderApplicantProfiles'
import HolderHiringDashboard from './components/HolderHiringDashboard'
import HolderAssessmentConfig from './components/HolderAssessmentConfig'
import ApplicantInterviewSchedule from './components/ApplicantInterviewSchedule'
import PlaceholderStep from './components/PlaceholderStep'

function App() {
  const step = useQuizStore((s) => s.step)
  const appStep = useAppStore((s) => s.appStep)
  const setAppStep = useAppStore((s) => s.setAppStep)
  const userType = useAppStore((s) => s.userType)
  const companyPortal = useAppStore((s) => s.companyPortal)

  // Landing: two user types (College Student | Company User)
  if (userType === null) return <LandingPage />

  // Applicant custom-role assessment (from Applicant Portal)
  if (appStep === 'applicantAssessment') return <ApplicantAssessmentFlow />

  // Holder: Schedule interviews
  if (appStep === 'holderScheduleInterviews') {
    return (
      <HolderScheduleInterviews
        onBack={() => setAppStep(null)}
      />
    )
  }

  // Holder: Configure assessment (questions, difficulty)
  if (appStep === 'holderAssessmentConfig') {
    return (
      <HolderAssessmentConfig
        onBack={() => setAppStep(null)}
      />
    )
  }

  // Holder: Hiring dashboard (metrics, hold vs hire, diversity)
  if (appStep === 'holderHiringDashboard') {
    return (
      <HolderHiringDashboard
        onBack={() => setAppStep(null)}
      />
    )
  }

  // Holder: Applicant profiles & assessment results
  if (appStep === 'holderApplicantProfiles') {
    return (
      <HolderApplicantProfiles
        onBack={() => setAppStep(null)}
      />
    )
  }

  // Applicant: View interview schedule
  if (appStep === 'applicantInterviewSchedule') {
    return (
      <ApplicantInterviewSchedule
        onBack={() => setAppStep(null)}
      />
    )
  }

  // Daily Assessment & Rankings (from Home or Applicant Portal)
  if (appStep === 'dailyAssessment') return <DailyAssessment />
  if (appStep === 'dailyResults') return <DailyResults />
  if (appStep === 'dailyRankings') return <DailyRankings />

  // Company User flow: Owner vs Applicant choice, then respective portal
  if (userType === 'business') {
    if (!companyPortal) return <CompanyPortal />
    if (companyPortal === 'owner') return <CompanyOwnerPortal />
    if (companyPortal === 'applicant') return <CompanyApplicantPortal />
  }

  // Auth: Google & GitHub only, separate for Holder vs Applicant
  if (appStep === 'auth') return <Auth />
  if (appStep === 'syllabusUpload') return <SyllabusUpload />
  if (appStep === 'syllabusRoadmap') return <SyllabusRoadmap />
  if (appStep === 'studentInput') return <PlaceholderStep title="What should I learn in first year?" onBack={() => setAppStep(null)} />
  if (appStep === 'studentRoadmap') return <PlaceholderStep title="Student Roadmap" onBack={() => setAppStep('studentInput')} />

  // College Student: full quiz portal
  return (
    <>
      {step === 'home' && <Home />}
      {step === 'quiz' && <AdaptiveQuiz />}
      {step === 'results' && <Results />}
      {step === 'roadmap' && <Roadmap />}
      {step === 'videos' && <Videos />}
      {step === 'postVideoQuiz' && <PostVideoQuiz />}
      {step === 'postVideoResults' && <PostVideoResults />}
      {step === 'certificate' && <Certificate />}
    </>
  )
}

export default App
