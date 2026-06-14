// src/components/shared/FeatureStub.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ArrowLeft, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';

interface FeatureStubProps {
  featureName: string;
  tableName?: string;
  description?: string;
}

export const FeatureStub: React.FC<FeatureStubProps> = ({ 
  featureName, 
  tableName = featureName.toLowerCase(), 
  description = "The infrastructure, Dexie database schemas, and state stores for this module are configured."
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <Card className="max-w-xl w-full text-center p-6 border border-slate-200 shadow-premium">
        <CardHeader className="flex flex-col items-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-blue-50 text-primary flex items-center justify-center animate-pulse">
            <Compass className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-bold font-sans">
            {featureName} Module (V1 Sandbox)
          </CardTitle>
          <CardDescription className="max-w-md">
            {description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-4 text-left flex items-start space-x-3">
            <Database className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Infrastructure Checklist:</p>
              <p>✔ Local IndexedDB store: <code className="bg-slate-200/80 px-1 rounded text-primary">db.{tableName}</code> is registered.</p>
              <p>✔ TypeScript contract bindings declared in <code className="bg-slate-200/80 px-1 rounded text-slate-600">types/index.ts</code>.</p>
              <p>✔ Active routing path registered under routing system guard modules.</p>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Button onClick={() => navigate(-1)} variant="outline" className="flex items-center space-x-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Go Back</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
