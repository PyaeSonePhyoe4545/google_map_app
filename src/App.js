import React from 'react';
import LayoutShell from './components/LayoutShell';
import PlacesPage from './pages/places/PlacesPage';
function App() {
    return (
        <LayoutShell>
            <PlacesPage />
        </LayoutShell>
    );
}

export default App;