import { router } from 'expo-router';
import { openScreen } from './openScreen';

const push = router.push as jest.Mock;

describe('openScreen', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('dois toques seguidos abrem a tela uma vez só', () => {
    openScreen({ pathname: '/deck/[id]', params: { id: 'a' } });
    openScreen({ pathname: '/deck/[id]', params: { id: 'a' } });
    expect(push).toHaveBeenCalledTimes(1);

    openScreen({ pathname: '/deck/[id]', params: { id: 'b' } });
    expect(push).toHaveBeenCalledTimes(2);
    jest.advanceTimersByTime(1000);
    openScreen({ pathname: '/deck/[id]', params: { id: 'b' } });
    expect(push).toHaveBeenCalledTimes(3);
  });
});
