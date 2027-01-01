// Shown instead of the page while it loads, or when something is wrong
export function Notice({ text, action, onAction }: { text: string; action?: string; onAction: () => void }) {
  return (
    <main className="notice">
      <p role="status">{text}</p>
      {action && <button onClick={onAction}>{action}</button>}
    </main>
  );
}
