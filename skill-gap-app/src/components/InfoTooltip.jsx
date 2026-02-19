export default function InfoTooltip({ term, definition, children }) {
  return (
    <span title={definition} className="cursor-help border-b border-dashed border-slate-500">
      {children}
    </span>
  );
}
