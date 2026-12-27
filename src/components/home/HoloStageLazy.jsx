import { lazy, Suspense } from 'react';

// Parçacık bulutu süstür: three.js (~165 KB) ayrı iner, metin ve düğmeler onu beklemez.
const HoloStage = lazy(() => import('./HoloStage'));

const HoloStageLazy = (props) => <Suspense fallback={null}><HoloStage {...props} /></Suspense>;

export default HoloStageLazy;
