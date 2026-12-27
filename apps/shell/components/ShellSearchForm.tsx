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
      className="h-11 w-full rounded-full border border-line bg-bg px-4 text-sm text-ink placeholder:text-mut md:max-w-xl"
    />
  </form>
);
