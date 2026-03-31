/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EditableContent } from '../../types/portfolio';
import { PortfolioPage } from './PortfolioPage';

interface PortfolioViewProps {
  data: EditableContent;
  previewMode?: 'draft' | 'published';
  isEmbedded?: boolean;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ 
  data, 
  previewMode = 'draft',
  isEmbedded = false 
}) => {
  return (
    <PortfolioPage 
      data={data} 
      previewMode={previewMode} 
      isEmbedded={isEmbedded} 
    />
  );
};

