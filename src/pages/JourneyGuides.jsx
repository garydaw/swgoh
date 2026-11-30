import React, {useState} from 'react'
import { apiRequest } from '../helpers/apiRequest';
import { useLoaderData, useRevalidator } from 'react-router';
import SearchableList from '../components/general/SearchableList';
import {  useSearchParams } from 'react-router-dom';
import CharacterImage from '../components/units/CharacterImage';
import 'react-quill/dist/quill.snow.css';
import { useAuth } from '../store/useAuth';
import {
  MDXEditor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  linkPlugin,
  markdownShortcutPlugin,
  diffSourcePlugin,
  DiffSourceToggleWrapper,
  toolbarPlugin,
  UndoRedo,
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  ListsToggle,
  CreateLink,
  InsertThematicBreak
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css'
import ReactMarkdown from 'react-markdown';

export function journeyLoader({params, request}){
  
  return apiRequest("journey/", true, "GET");
  
}

export default function JourneyGuides() {
  const [searchParams, setSearchParams] = useSearchParams();
  const loader = useLoaderData();
  const [adminMode, setAdminMode] = useState(false)
  const [adminGuide, setAdminGuide] = useState("");

  let revalidator = useRevalidator();

  const {admin} = useAuth();

  const editGuide = () => {
    setAdminGuide(character.guide);
    setAdminMode(true);
  }

  const searchGuideHandleItemClick = (item) => {

    // Update the URL query parameter
    setSearchParams({ journey_guide: item["base_id"] });
  };

  
  let character = loader.find(obj => obj.base_id === searchParams.get('journey_guide')) || {character_name:"Search for a guide", base_id:""};


  const saveJourneyGuide = async() => {
    
    const result = await apiRequest('journey', true, 'POST', { base_id:character.base_id, guide:adminGuide })
      if(result.result){
        revalidator.revalidate();
      }

    setAdminMode(false);
}

  
  return (
    <div>
      <div className="d-flex justify-content mb-2">
        <h2>Journey Guides</h2>
        <div style={{maxWidth:"250px"}}>
          <SearchableList
              items={loader}
              item_id="base_id"
              item_name="character_name"
              placeholder={character.character_name}
              clickHandler={searchGuideHandleItemClick}/>
        </div>
      </div>
      {character.base_id !== "" && <CharacterImage character={character} centreImage="false"/>}
      {adminMode == false &&  <ReactMarkdown>{character.guide}</ReactMarkdown>}
      {adminMode == true && <div className='mt-1'>
        <MDXEditor
            markdown={adminGuide}
            onChange={(markdown) => setAdminGuide(markdown)}
            plugins={[
              headingsPlugin(),
              listsPlugin(),
              quotePlugin(),
              thematicBreakPlugin(),
              linkPlugin(),
              markdownShortcutPlugin(),

              diffSourcePlugin({
                viewMode: 'rich-text',
                diffMarkdown: adminGuide
              }),

              toolbarPlugin({
                toolbarContents: () => (
                 <DiffSourceToggleWrapper>
                    <UndoRedo />
                    <BlockTypeSelect />
                    <BoldItalicUnderlineToggles />
                    <ListsToggle />
                    <CreateLink />
                  </DiffSourceToggleWrapper>
                )
              })
            ]}
          />
        <button className="btn btn-primary mt-1" onClick={saveJourneyGuide}>Save</button>
      </div>}
      
      {admin === 1 && adminMode === false && character.base_id !== "" && <button className="btn btn-primary" onClick={editGuide}>Edit</button>}
    </div>
  )
}
