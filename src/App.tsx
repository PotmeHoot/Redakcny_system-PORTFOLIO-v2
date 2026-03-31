/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import WorkEditorApp from './admin/WorkEditorApp';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-neutral-50">
        <WorkEditorApp />
      </div>
    </ErrorBoundary>
  );
}
