import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { TabBar, type TabItem } from './TabBar';

const items: TabItem[] = [
  { key: 'today', label: 'Hoje', icon: 'home' },
  { key: 'diary', label: 'Diário', icon: 'diary' },
];

describe('TabBar', () => {
  it('marca a aba ativa e avisa a seleção', async () => {
    const onSelect = jest.fn();
    await renderWithTheme(<TabBar items={items} activeKey="today" onSelect={onSelect} />);

    expect(screen.getByRole('tab', { name: /Hoje/ })).toBeSelected();
    await fireEvent.press(screen.getByText('Diário'));

    expect(onSelect).toHaveBeenCalledWith('diary');
  });
});
