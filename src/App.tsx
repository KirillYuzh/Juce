import { Page, PageContent, PageHeader } from './components/ui/Page';
import { Stack } from './components/ui/Layout';
import { Text } from './components/ui/Typography';

export function App() {
  return (
    <Page>
      <PageHeader
        title="Juce UI"
        description="Готовые экраны и композиции живут в Storybook: Primitives → Page."
      />
      <PageContent>
        <Stack gap="3">
          <Text tone="secondary">
            Запустите npm run storybook и откройте Primitives → Page: там репозиторий, счета банка,
            профиль и студия разработчика, собранные из List, Table, Card, Button и других
            компонентов.
          </Text>
        </Stack>
      </PageContent>
    </Page>
  );
}
