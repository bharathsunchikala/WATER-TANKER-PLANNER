import { Component, type ReactNode } from "react";
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main style={{ padding: 32, fontFamily: "system-ui" }}>
        <h1>JalMitra AI could not open this view</h1>
        <p>Reload the page or clear the saved demo to start again.</p>
        <button onClick={() => location.reload()}>Reload</button>{" "}
        <button
          onClick={() => {
            localStorage.removeItem("jalmitra.v1");
            location.assign("/");
          }}
        >
          Reset demo
        </button>
      </main>
    );
  }
}
