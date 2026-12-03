// Source - https://stackoverflow.com/a/46176359
// Posted by Misha Light, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-03, License - CC BY-SA 4.0

import { useEffect } from "react";

function PremierePage() {
  useEffect(() => {
    document.title = "My Page Title";
  }, []);
  return (
    <div className="container">
      <h1>Welcome to the Premiere Page</h1>
      <p>This is the main landing page of the application.</p>
    </div>
  );
}
export default PremierePage;
