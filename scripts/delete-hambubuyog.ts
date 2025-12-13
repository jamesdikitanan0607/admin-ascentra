
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://tppimfexrhptzdxlxcbj.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcGltZmV4cmhwdHpkeGx4Y2JqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODA5MzczMywiZXhwIjoyMDczNjY5NzMzfQ.SYCLq43OaWJv-M6JH6eZonwNgApI6wJlr_pr7ROAGzM';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function deleteHambubuyog() {
    console.log('Searching for "Mount Hambubuyog"...');

    const { data: spots, error: searchError } = await supabase
        .from('hiking_spots')
        .select('hiking_spot_id, name')
        .ilike('name', '%Hambubuyog%');

    if (searchError) {
        console.error('Error searching for spot:', searchError);
        return;
    }

    if (!spots || spots.length === 0) {
        console.log('No hiking spot found with name "Mount Hambubuyog".');
        return;
    }

    console.log(`Found ${spots.length} spot(s):`, spots);

    for (const spot of spots) {
        console.log(`Deleting spot: ${spot.name} (ID: ${spot.hiking_spot_id})...`);
        const { error: deleteError } = await supabase
            .from('hiking_spots')
            .delete()
            .eq('hiking_spot_id', spot.hiking_spot_id);

        if (deleteError) {
            console.error(`Failed to delete spot ${spot.hiking_spot_id}:`, deleteError);
        } else {
            console.log(`Successfully deleted spot ${spot.hiking_spot_id}.`);
        }
    }
}

deleteHambubuyog();
