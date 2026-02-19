import { useQuizStore } from '../store/useQuizStore';
import AdaptiveQuiz from './AdaptiveQuiz';
import Results from './Results';
import Roadmap from './Roadmap';

export default function ApplicantAssessmentFlow() {
  const step = useQuizStore((s) => s.step);

  return (
    <>
      {step === 'quiz' && <AdaptiveQuiz />}
      {step === 'results' && <Results />}
      {step === 'roadmap' && <Roadmap />}
    </>
  );
}
