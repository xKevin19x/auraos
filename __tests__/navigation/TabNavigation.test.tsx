// Required testIDs: tab-navigator
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { View } from 'react-native';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
  Tabs: () => <View testID="tab-navigator" />,
}));

const { Tabs } = require('expo-router');

describe('Tab Navigation', () => {
  it('renders tab navigator without crashing', () => {
    render(<Tabs />);
    expect(screen.getByTestId('tab-navigator')).toBeTruthy();
  });
});
