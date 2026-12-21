import { Button, Card, MessageBar, MessageBarBody, Spinner } from '@fluentui/react-components';
import { ArrowClockwise20Regular, CheckmarkCircle20Regular, DocumentSearch20Regular } from '@fluentui/react-icons';
import type { ApiResult } from '../api';
import type { ReactNode } from 'react';

export function StatusView<T>({ result, onRetry, children }: { result: ApiResult<T> | null; onRetry: () => void; children: (data: T) => ReactNode }) {
  if (!result || result.status === 'loading') {
    return <Card className="state-card state-loading"><Spinner label="Loading your summit details…" /></Card>;
  }
  if (result.status === 'error') {
    return (
      <MessageBar intent="error">
        <MessageBarBody>{result.message} <Button appearance="subtle" icon={<ArrowClockwise20Regular />} onClick={onRetry}>Try again</Button></MessageBarBody>
      </MessageBar>
    );
  }
  if (result.status === 'empty') {
    return (
      <Card className="state-card state-empty">
        <DocumentSearch20Regular fontSize={28} />
        <h3>No information to show yet</h3>
        <p>There are no summit records available for this view.</p>
        <Button appearance="secondary" icon={<ArrowClockwise20Regular />} onClick={onRetry}>Refresh</Button>
      </Card>
    );
  }
  return <>{children(result.data)}</>;
}

export function Confirmation({ children }: { children: ReactNode }) {
  return <MessageBar intent="success"><CheckmarkCircle20Regular /><MessageBarBody>{children}</MessageBarBody></MessageBar>;
}
