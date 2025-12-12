import React, { useState, useEffect } from 'react';

// Interfaces
interface SplitwiseToken {
    accessToken: string;
    tokenSecret?: string;
    expiresIn?: number;
}

const STORAGE_KEY = 'splitwise_auth_token';
const STATE_STORAGE_KEY = 'splitwise_connection_status';

interface SplitwiseConnectButtonProps {
    propertyName?: string;
}

const SplitwiseConnectButton: React.FC<SplitwiseConnectButtonProps> = ({ propertyName }) => {
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Checa token e status ao montar o componente
    useEffect(() => {
        const storedStatus = localStorage.getItem(STATE_STORAGE_KEY);
        const storedToken = localStorage.getItem(STORAGE_KEY);

        if (storedStatus === 'connected' && storedToken) {
            setIsConnected(true);
        }

        // Checa token na URL (callback do OAuth)
        const params = new URLSearchParams(window.location.search);
        const token = params.get('splitwise_token');

        if (token) {
            const tokenData: SplitwiseToken = { accessToken: token };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tokenData));
            localStorage.setItem(STATE_STORAGE_KEY, 'connected');
            setIsConnected(true);

            // Limpa URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    const handleConnect = async () => {
        const propName = propertyName || 'Imóvel Padrão';

        setIsLoading(true);

        try {
            const response = await fetch('/api/splitwise/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: 'standard_user', property_name: propName }),
            });

            if (!response.ok) throw new Error('Falha ao iniciar autenticação');

            const data = await response.json();

            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error('URL de autenticação não fornecida');
            }
        } catch (error) {
            console.error('Erro ao conectar Splitwise:', error);
            alert('Não foi possível conectar ao Splitwise. Tente novamente.');
            setIsLoading(false);
        }
    };

    // Renderiza mensagem se já conectado
    if (isConnected) {
        return (
            <div className="flex items-center text-green-500 text-sm font-medium animate-fade-in p-2 border border-green-500/20 bg-green-500/10 rounded-lg">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Conectado ao Splitwise
            </div>
        );
    }

    // Renderiza botão de conexão
    return (
        <button
            onClick={handleConnect}
            disabled={isLoading}
            className={`
        relative flex items-center justify-center px-4 py-2 
        bg-blue-600 hover:bg-blue-700 text-white 
        font-medium rounded-lg shadow-sm 
        transition-all duration-200 ease-in-out transform hover:-translate-y-0.5
        disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900
      `}
            aria-label="Conectar ao Splitwise"
        >
            {isLoading ? (
                <>
                    <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                    Redirecionando...
                </>
            ) : (
                <>
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 19C4.4 19 4 18.6 4 18V9.5C4 9.2 4.1 9 4.3 8.8L12 2L19.7 8.8C19.9 9 20 9.2 20 9.5V18C20 18.6 19.6 19 19 19H14V14H10V19H5Z" />
                    </svg>
                    Conectar ao Splitwise
                </>
            )}
        </button>
    );
};

export default SplitwiseConnectButton;
