import { toast } from 'sonner';
import { isNativeApp, openExternalUrl } from '@/lib/native-platform';

export default function ExternalResourceLink({ href, children, ...props }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      {...props}
      onClick={(event) => {
        if (!isNativeApp()) return;
        event.preventDefault();
        void openExternalUrl(href).catch(() =>
          toast.error('This link could not be opened. Please try again.'),
        );
      }}
    >
      {children}
    </a>
  );
}
