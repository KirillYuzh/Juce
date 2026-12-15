import { Page, PageContent, PageHeader } from './components/blocks/page';
import { Stack } from './components/ui/stack';
import { Text } from './components/ui/text';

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
