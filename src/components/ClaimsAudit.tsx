import React, { useState, useCallback, useEffect } from 'react';
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Edit3, 
  Check, 
  X, 
  FileText, 
  Building2, 
  User, 
  ChevronRight,
  Filter,
  Copy,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { 
  allClaims, 
  mockMembers, 
  mockProviders, 
  mockTableOfBenefits, 
  calculateSummary,
  type Claim,
  type Alert,
  type RejectionReason
} from '@/data/mockData';

const ClaimsAudit = () => {
  const [claims, setClaims] = useState<Claim[]>(allClaims);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [editingCell, setEditingCell] = useState<{ claimId: string; field: string } | null>(null);
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  
  const summary = calculateSummary(claims);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          navigateRow(-1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          navigateRow(1);
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedClaim) {
            setEditingCell({ claimId: selectedClaim.id, field: 'invoice' });
          }
          break;
        case 'a':
          if (!e.ctrlKey) approveClaim();
          break;
        case 'r':
          if (!e.ctrlKey) rejectClaim();
          break;
        case 'd':
          if (!e.ctrlKey) toggleDrawer();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedClaim, claims]);

  const navigateRow = (direction: number) => {
    if (!selectedClaim) {
      setSelectedClaim(claims[0]);
      return;
    }
    
    const currentIndex = claims.findIndex(c => c.id === selectedClaim.id);
    const newIndex = Math.max(0, Math.min(claims.length - 1, currentIndex + direction));
    setSelectedClaim(claims[newIndex]);
  };

  const approveClaim = () => {
    if (!selectedClaim) return;
    // Implementation for approve claim
    console.log('Approving claim:', selectedClaim.id);
  };

  const rejectClaim = () => {
    if (!selectedClaim) return;
    // Implementation for reject claim
    console.log('Rejecting claim:', selectedClaim.id);
  };

  const toggleDrawer = () => {
    if (selectedClaim) {
      setSelectedClaim(null);
    } else if (claims.length > 0) {
      setSelectedClaim(claims[0]);
    }
  };

  const handleCellEdit = (claimId: string, field: string, value: any) => {
    setClaims(prev => prev.map(claim => 
      claim.id === claimId ? { ...claim, [field]: value } : claim
    ));
    setEditingCell(null);
  };

  const toggleBulkSelect = (claimId: string) => {
    setBulkSelected(prev => 
      prev.includes(claimId) 
        ? prev.filter(id => id !== claimId)
        : [...prev, claimId]
    );
  };

  const AlertIcon = ({ type }: { type: Alert['type'] }) => {
    const iconProps = { size: 14 };
    switch (type) {
      case 'CRITICAL': return <AlertTriangle {...iconProps} className="text-critical" />;
      case 'WARNING': return <AlertCircle {...iconProps} className="text-warning" />;
      case 'INFO': return <Info {...iconProps} className="text-info" />;
    }
  };

  const AlertBadge = ({ alerts }: { alerts: Alert[] }) => {
    const groupedAlerts = alerts.reduce((acc, alert) => {
      acc[alert.type] = (acc[alert.type] || 0) + 1;
      return acc;
    }, {} as Record<Alert['type'], number>);

    return (
      <Popover>
        <PopoverTrigger asChild>
          <div className="flex items-center gap-1 cursor-pointer">
            {Object.entries(groupedAlerts).map(([type, count]) => (
              <div key={type} className="flex items-center gap-1">
                <AlertIcon type={type as Alert['type']} />
                <span className="text-xs font-medium">{count}</span>
              </div>
            ))}
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-3">
            {['CRITICAL', 'WARNING', 'INFO'].map(severity => {
              const severityAlerts = alerts.filter(a => a.type === severity);
              if (severityAlerts.length === 0) return null;
              
              return (
                <div key={severity} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertIcon type={severity as Alert['type']} />
                    <span className="font-semibold text-sm">{severity}</span>
                  </div>
                  {severityAlerts.map(alert => (
                    <div key={alert.id} className="ml-6 space-y-1">
                      <div className="text-sm">{alert.message}</div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-6 text-xs">
                          <Filter size={12} className="mr-1" />
                          Filter
                        </Button>
                        <Button size="sm" variant="outline" className="h-6 text-xs">
                          <Copy size={12} className="mr-1" />
                          Copy
                        </Button>
                        <Button size="sm" variant="outline" className="h-6 text-xs">
                          <ExternalLink size={12} className="mr-1" />
                          ToB
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  const ReasonChips = ({ reasons }: { reasons: RejectionReason[] }) => {
    if (reasons.length === 0) return <span className="text-muted-foreground">-</span>;
    
    const [primary, ...others] = reasons;
    
    return (
      <div className="flex items-center gap-1">
        <Badge variant="outline" className="reason-chip primary">
          {primary.code}
        </Badge>
        {others.length > 0 && (
          <Badge variant="secondary" className="reason-chip secondary">
            +{others.length}
          </Badge>
        )}
      </div>
    );
  };

  const UtilizationBar = ({ used, limit, type }: { used: number; limit: number; type: string }) => {
    const percentage = (used / limit) * 100;
    const level = percentage > 80 ? 'high' : percentage > 60 ? 'medium' : 'low';
    
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span>{type}</span>
          <span>{used}/{limit}</span>
        </div>
        <div className={`utilization-bar utilization-${level}`}>
          <div 
            className="utilization-fill" 
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Summary Header */}
      <div className="sticky top-0 z-50 bg-background border-b border-border shadow-sm">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="summary-stat">
                <div className="summary-label">Gross</div>
                <div className="summary-value financial-positive">
                  ${summary.gross.toLocaleString()}
                </div>
              </div>
              <div className="summary-stat">
                <div className="summary-label">Rejected</div>
                <div className="summary-value financial-negative">
                  ${summary.rejected.toLocaleString()}
                </div>
              </div>
              <div className="summary-stat">
                <div className="summary-label">Net</div>
                <div className="summary-value">
                  ${summary.net.toLocaleString()}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <AlertTriangle size={16} className="text-critical" />
                  <span className="text-sm font-medium">{summary.alerts.critical}</span>
                </div>
                <div className="flex items-center gap-1">
                  <AlertCircle size={16} className="text-warning" />
                  <span className="text-sm font-medium">{summary.alerts.warning}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Info size={16} className="text-info" />
                  <span className="text-sm font-medium">{summary.alerts.info}</span>
                </div>
              </div>
              
              <div className="w-32">
                <UtilizationBar used={75} limit={100} type="Policy" />
              </div>
            </div>
          </div>
          
          {/* Bulk Actions */}
          {bulkSelected.length > 0 && (
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {bulkSelected.length} claims selected
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="default">Approve</Button>
                  <Button size="sm" variant="destructive">Reject</Button>
                  <Button size="sm" variant="outline">Partial</Button>
                  <Button size="sm" variant="outline">Export</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex">
        {/* Main Claims Grid */}
        <div className="flex-1 p-4">
          <div className="claims-grid">
            {/* Grid Header */}
            <div className="claims-header">
              <div className="flex">
                <div className="claims-cell w-12">
                  <Checkbox />
                </div>
                <div className="claims-cell w-32">Invoice</div>
                <div className="claims-cell w-24">D.O.T</div>
                <div className="claims-cell w-48">Service</div>
                <div className="claims-cell w-32">Drug</div>
                <div className="claims-cell w-16">Qty</div>
                <div className="claims-cell w-24">Contracted</div>
                <div className="claims-cell w-24">Billed</div>
                <div className="claims-cell w-24">Allowed</div>
                <div className="claims-cell w-24">Gross</div>
                <div className="claims-cell w-24">Rejected</div>
                <div className="claims-cell w-24">Net</div>
                <div className="claims-cell w-32">Reasons</div>
                <div className="claims-cell w-32">Alerts</div>
                <div className="claims-cell w-24">Actions</div>
              </div>
            </div>

            {/* Grid Rows */}
            {claims.map((claim) => (
              <div
                key={claim.id}
                className={`claims-row ${selectedClaim?.id === claim.id ? 'selected' : ''}`}
                onClick={() => setSelectedClaim(claim)}
              >
                <div className="flex">
                  <div className="claims-cell w-12">
                    <Checkbox
                      checked={bulkSelected.includes(claim.id)}
                      onCheckedChange={() => toggleBulkSelect(claim.id)}
                    />
                  </div>
                  <div className="claims-cell w-32">
                    {editingCell?.claimId === claim.id && editingCell?.field === 'invoice' ? (
                      <Input
                        defaultValue={claim.invoice}
                        className="inline-edit"
                        onBlur={(e) => handleCellEdit(claim.id, 'invoice', e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleCellEdit(claim.id, 'invoice', e.currentTarget.value);
                          }
                        }}
                        autoFocus
                      />
                    ) : (
                      <span 
                        onDoubleClick={() => setEditingCell({ claimId: claim.id, field: 'invoice' })}
                        className="cursor-pointer hover:bg-muted rounded px-1"
                      >
                        {claim.invoice}
                      </span>
                    )}
                  </div>
                  <div className="claims-cell w-24">{claim.dateOfTreatment}</div>
                  <div className="claims-cell w-48">{claim.service}</div>
                  <div className="claims-cell w-32">{claim.drug || '-'}</div>
                  <div className="claims-cell w-16">{claim.quantity}</div>
                  <div className="claims-cell w-24">${claim.contracted.toFixed(2)}</div>
                  <div className="claims-cell w-24">${claim.billed.toFixed(2)}</div>
                  <div className="claims-cell w-24">${claim.allowed.toFixed(2)}</div>
                  <div className="claims-cell w-24 financial-positive">${claim.gross.toFixed(2)}</div>
                  <div className="claims-cell w-24 financial-negative">${claim.rejected.toFixed(2)}</div>
                  <div className="claims-cell w-24">${claim.net.toFixed(2)}</div>
                  <div className="claims-cell w-32">
                    <ReasonChips reasons={claim.rejectionReasons} />
                  </div>
                  <div className="claims-cell w-32">
                    <AlertBadge alerts={claim.alerts} />
                  </div>
                  <div className="claims-cell w-24">
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                        <Edit3 size={12} />
                      </Button>
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                        <Check size={12} />
                      </Button>
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                        <X size={12} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Drawer */}
        {selectedClaim && (
          <div className="w-96 border-l border-border bg-card p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Member Information */}
              <div className="drawer-section">
                <div className="flex items-center gap-2 mb-3">
                  <User size={18} />
                  <h3 className="font-semibold">Member Information</h3>
                </div>
                {mockMembers[selectedClaim.memberId] && (
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Name: </span>
                      {mockMembers[selectedClaim.memberId].name}
                    </div>
                    <div>
                      <span className="font-medium">Plan: </span>
                      {mockMembers[selectedClaim.memberId].planType} ({mockMembers[selectedClaim.memberId].tier})
                    </div>
                    <div>
                      <span className="font-medium">Status: </span>
                      <Badge variant={mockMembers[selectedClaim.memberId].eligibility === 'ACTIVE' ? 'default' : 'destructive'}>
                        {mockMembers[selectedClaim.memberId].eligibility}
                      </Badge>
                    </div>
                  </div>
                )}
              </div>

              {/* Coverage Utilization */}
              <div className="drawer-section">
                <h3 className="font-semibold mb-3">Coverage Utilization</h3>
                {mockMembers[selectedClaim.memberId] && (
                  <div className="space-y-3">
                    <UtilizationBar 
                      used={mockMembers[selectedClaim.memberId].utilization.visits.used}
                      limit={mockMembers[selectedClaim.memberId].utilization.visits.limit}
                      type="Visits"
                    />
                    <UtilizationBar 
                      used={mockMembers[selectedClaim.memberId].utilization.services.used}
                      limit={mockMembers[selectedClaim.memberId].utilization.services.limit}
                      type="Services"
                    />
                    <UtilizationBar 
                      used={mockMembers[selectedClaim.memberId].utilization.prescriptions.used}
                      limit={mockMembers[selectedClaim.memberId].utilization.prescriptions.limit}
                      type="Prescriptions"
                    />
                  </div>
                )}
              </div>

              {/* Provider Information */}
              <div className="drawer-section">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 size={18} />
                  <h3 className="font-semibold">Provider Information</h3>
                </div>
                {mockProviders[selectedClaim.providerId] && (
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Name: </span>
                      {mockProviders[selectedClaim.providerId].name}
                    </div>
                    <div>
                      <span className="font-medium">Network: </span>
                      <Badge variant={mockProviders[selectedClaim.providerId].network === 'IN_NETWORK' ? 'default' : 'destructive'}>
                        {mockProviders[selectedClaim.providerId].network}
                      </Badge>
                    </div>
                    {mockProviders[selectedClaim.providerId].blacklisted && (
                      <div>
                        <Badge variant="destructive">BLACKLISTED</Badge>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Table of Benefits */}
              <div className="drawer-section">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={18} />
                  <h3 className="font-semibold">Table of Benefits</h3>
                </div>
                {mockTableOfBenefits.coverage[selectedClaim.service] && (
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Coverage: </span>
                      <Badge variant={mockTableOfBenefits.coverage[selectedClaim.service].covered ? 'default' : 'destructive'}>
                        {mockTableOfBenefits.coverage[selectedClaim.service].covered ? 'Covered' : 'Not Covered'}
                      </Badge>
                    </div>
                    {mockTableOfBenefits.coverage[selectedClaim.service].copay && (
                      <div>
                        <span className="font-medium">Copay: </span>
                        ${mockTableOfBenefits.coverage[selectedClaim.service].copay}
                      </div>
                    )}
                    {mockTableOfBenefits.coverage[selectedClaim.service].preauth && (
                      <div>
                        <Badge variant="secondary">Pre-authorization Required</Badge>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimsAudit;