interface ShellSearchFormProps {
  id: string;
  searchQuery?: string;
  className?: string;
}

export const ShellSearchForm = ({ id, searchQuery = '', className }: ShellSearchFormProps) => (
  <form action="/search" className={className}>
    <label htmlFor={id} className="sr-only">
      Search communities and events
    </label>
    <input
      id={id}
      name="q"
      type="search"
      defaultValue={searchQuery}
      placeholder="Search communities, events…"
      className="h-10 w-full rounded-xl border border-line px-3 text-sm md:max-w-md"
    />
  </form>
);
