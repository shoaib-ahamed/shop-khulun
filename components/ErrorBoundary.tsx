import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
}

/**
 * Simple error boundary that catches rendering errors in its child tree.
 * If an error occurs, it renders the provided fallback UI or a default message.
 */
export default class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(_: Error): State {
        // Update state so the next render shows the fallback UI.
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // You could log the error to an external service here.
        console.error('ErrorBoundary caught an error', error, errorInfo);
    }

    render() {
        const { hasError } = this.state;
        const { fallback, children } = this.props;

        if (hasError) {
            return fallback ?? (
                <div style={{ color: 'red' }}>
                    Something went wrong. Please try refreshing the page.
                </div>
            );
        }

        return children;
    }
}
