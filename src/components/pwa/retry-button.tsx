"use client";

export function RetryButton() {
  return (
    <button type="button" className="btn btn-primary btn-block" onClick={() => window.location.reload()}>
      Tentar novamente
    </button>
  );
}
