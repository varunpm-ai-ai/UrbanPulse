'use client';

import { ReactNode, useEffect } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import { useTrafficStore } from '@/store/trafficStore';
import { toast } from 'sonner';

export function SocketProvider({ children }: { children: ReactNode }) {
  const addIncident = useTrafficStore((state) => state.addIncident);
  const removeIncident = useTrafficStore((state) => state.removeIncident);

  useEffect(() => {
    connectSocket();
    const socket = getSocket();

    const handleTrafficUpdate = (incident: any) => {
      addIncident(incident);
      toast.warning(`Traffic Alert: ${incident.title}`, {
        description: incident.description,
      });
    };

    const handleTrafficResolved = (incidentId: string) => {
      removeIncident(incidentId);
      toast.success('Traffic Incident Cleared', {
        description: 'Road condition updated in realtime.',
      });
    };

    socket.on('traffic:update', handleTrafficUpdate);
    socket.on('traffic:resolved', handleTrafficResolved);

    return () => {
      socket.off('traffic:update', handleTrafficUpdate);
      socket.off('traffic:resolved', handleTrafficResolved);
      disconnectSocket();
    };
  }, [addIncident, removeIncident]);

  return <>{children}</>;
}
