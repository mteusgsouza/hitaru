import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { SideNav } from './SideNav';
import type { TabItem } from './TabBar';
import { Text } from './Text';

const items: TabItem[] = [
  { key: 'today', label: 'Hoje', icon: 'home' },
  { key: 'diary', label: 'Diário', icon: 'diary' },
];

describe('SideNav', () => {
  it('mostra a marca, destaca a seção atual e avisa a seleção', async () => {
    const onSelect = jest.fn();
    await renderWithTheme(<SideNav items={items} activeKey="today" onSelect={onSelect} header={<Text>Hitaru</Text>} />);

    expect(screen.getByText('Hitaru')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: /Hoje/ })).toBeSelected();
    await fireEvent.press(screen.getByText('Diário'));

    expect(onSelect).toHaveBeenCalledWith('diary');
  });
});
