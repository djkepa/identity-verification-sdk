import type { AddressField } from '../../core/types';
import type React from 'react';

interface FieldConfig {
  name: AddressField;
  label: string;
  placeholder: string;
  type: React.HTMLInputTypeAttribute;
  autoComplete: string;
}

export const ADDRESS_FIELDS = [
  {
    name: 'street',
    label: 'Street Address',
    placeholder: '123 Main Street',
    type: 'text',
    autoComplete: 'street-address',
  },
  {
    name: 'city',
    label: 'City',
    placeholder: 'San Francisco',
    type: 'text',
    autoComplete: 'address-level2',
  },
  {
    name: 'state',
    label: 'State/Province',
    placeholder: 'California',
    type: 'text',
    autoComplete: 'address-level1',
  },
  {
    name: 'country',
    label: 'Country',
    placeholder: 'United States',
    type: 'text',
    autoComplete: 'country-name',
  },
  {
    name: 'postalCode',
    label: 'Postal/Zip Code',
    placeholder: '94102',
    type: 'text',
    autoComplete: 'postal-code',
  },
] satisfies FieldConfig[];
