/**
 * ErrorModalProvider.tsx
 *
 * Mount this ONCE near the root of your app (inside ThemeProvider).
 * It listens to the global event emitter from errorHandler.ts and renders
 * the ErrorModal whenever handleError / showErrorModal / etc. is called.
 *
 * Works with both functional and class components because the emitter is
 * module-level — no React context needed at the call site.
 *
 * Example (App.tsx):
 *   import ErrorModalProvider from './src/components/common/ErrorModalProvider';
 *   ...
 *   <ThemeProvider>
 *     <ErrorModalProvider>
 *       <NavigationContainer>...</NavigationContainer>
 *     </ErrorModalProvider>
 *   </ThemeProvider>
 */

import React, { useCallback, useEffect, useState } from 'react';
import { errorModalEmitter, type ErrorModalPayload } from '../../utils/errorHandler';
import ErrorModal from './ErrorModal';

// ─── Component ────────────────────────────────────────────────────────────────

const INITIAL_STATE: ErrorModalPayload = {
    title: '',
    message: '',
    type: 'error',
    onRetry: undefined,
};

type Props = {
    children: React.ReactNode;
};

const ErrorModalProvider: React.FC<Props> = ({ children }) => {
    const [visible, setVisible] = useState(false);
    const [payload, setPayload] = useState<ErrorModalPayload>(INITIAL_STATE);

    const handleShow = useCallback((incoming: ErrorModalPayload) => {
        setPayload(incoming);
        setVisible(true);
    }, []);

    useEffect(() => {
        // Subscribe to the module-level emitter
        errorModalEmitter.addListener(handleShow);
        return () => {
            errorModalEmitter.removeListener(handleShow);
        };
    }, [handleShow]);

    const handleDismiss = useCallback(() => {
        setVisible(false);
        // Small delay so the close animation plays before we wipe the payload
        setTimeout(() => setPayload(INITIAL_STATE), 300);
    }, []);

    return (
        <>
            {children}
            <ErrorModal
                visible={visible}
                type={payload.type}
                title={payload.title}
                message={payload.message}
                onRetry={payload.onRetry}
                okLabel={payload.okLabel}
                retryLabel={payload.retryLabel}
                onDismiss={handleDismiss}
            />
        </>
    );
};

export default ErrorModalProvider;
